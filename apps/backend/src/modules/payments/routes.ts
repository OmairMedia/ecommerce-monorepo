import type { FastifyPluginAsync } from "fastify";
import Stripe from "stripe";
import { z } from "zod";
import { logStateDrift, logStateTransition } from "../../lib/observability.js";
import { createPaymentProvider } from "./provider.js";

const createIntentSchema = z.object({
  checkoutSessionId: z.string().uuid(),
  cartToken: z.string().min(1)
});

const confirmIntentSchema = z.object({
  paymentIntentId: z.string().uuid(),
  cartToken: z.string().min(1),
  testPaymentMethodId: z.string().optional()
});

export const paymentRoutes: FastifyPluginAsync = async (app) => {
  const provider = createPaymentProvider(app.env);

  async function syncPaymentStateByProviderIntent(
    providerIntentId: string,
    status: "requires_payment_method" | "processing" | "succeeded" | "failed"
  ) {
    const paymentIntent = await app.prisma.paymentIntent.updateMany({
      where: {
        provider: "stripe",
        providerIntentId
      },
      data: {
        status
      }
    });

    if (paymentIntent.count === 0) {
      return {
        matched: false,
        paymentIntentId: null
      };
    }

    const matchedPaymentIntent = await app.prisma.paymentIntent.findFirst({
      where: {
        provider: "stripe",
        providerIntentId
      }
    });

    if (!matchedPaymentIntent) {
      return {
        matched: false,
        paymentIntentId: null
      };
    }

    if (status === "succeeded") {
      await app.prisma.order.updateMany({
        where: {
          paymentIntentId: matchedPaymentIntent.id,
          status: {
            not: "cancelled"
          }
        },
        data: {
          paymentStatus: "paid",
          status: "paid"
        }
      });
      return {
        matched: true,
        paymentIntentId: matchedPaymentIntent.id
      };
    }

    if (status === "failed") {
      await app.prisma.order.updateMany({
        where: {
          paymentIntentId: matchedPaymentIntent.id,
          status: {
            not: "cancelled"
          }
        },
        data: {
          paymentStatus: "failed"
        }
      });
    }

    return {
      matched: true,
      paymentIntentId: matchedPaymentIntent.id
    };
  }

  app.post(
    "/payments/webhooks/stripe",
    {
      config: {
        rawBody: true
      }
    },
    async (request, reply) => {
      if (app.env.PAYMENT_PROVIDER !== "stripe") {
        return reply.send({ received: true, ignored: true });
      }

      if (!app.env.STRIPE_SECRET_KEY || !app.env.STRIPE_WEBHOOK_SECRET) {
        return reply.badRequest("Stripe webhook configuration is missing");
      }

      const signature = request.headers["stripe-signature"];

      if (!signature || Array.isArray(signature)) {
        return reply.badRequest("Missing stripe-signature header");
      }

      if (!request.rawBody) {
        return reply.badRequest("Missing raw webhook body");
      }

      const stripe = new Stripe(app.env.STRIPE_SECRET_KEY);

      let event: Stripe.Event;

      try {
        event = stripe.webhooks.constructEvent(
          request.rawBody,
          signature,
          app.env.STRIPE_WEBHOOK_SECRET
        );
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Invalid stripe webhook signature";
        return reply.badRequest(message);
      }

      const existingWebhookEvent = await app.prisma.webhookEvent.findUnique({
        where: {
          provider_eventId: {
            provider: "stripe",
            eventId: event.id
          }
        }
      });

      if (existingWebhookEvent?.status === "processed" || existingWebhookEvent?.status === "ignored") {
        return reply.send({ received: true, duplicate: true });
      }

      const persistedWebhookEvent = existingWebhookEvent
        ? await app.prisma.webhookEvent.update({
            where: {
              provider_eventId: {
                provider: "stripe",
                eventId: event.id
              }
            },
            data: {
              type: event.type,
              status: "received",
              attempts: {
                increment: 1
              },
              payload: request.rawBody.toString("utf8"),
              errorMessage: null
            }
          })
        : await app.prisma.webhookEvent.create({
            data: {
              provider: "stripe",
              eventId: event.id,
              type: event.type,
              status: "received",
              payload: request.rawBody.toString("utf8")
            }
          });

      let shouldMarkIgnored = false;

      try {
        switch (event.type) {
          case "payment_intent.succeeded": {
            const intent = event.data.object as Stripe.PaymentIntent;
            const syncResult = await syncPaymentStateByProviderIntent(intent.id, "succeeded");

            if (!syncResult.matched) {
              logStateDrift(app.log, {
                domain: "payment",
                reason: "Webhook payment_intent.succeeded did not match local payment intent",
                details: {
                  webhookEventId: event.id,
                  providerIntentId: intent.id
                }
              });

              await app.prisma.webhookEvent.update({
                where: { id: persistedWebhookEvent.id },
                data: {
                  status: "failed",
                  errorMessage: `No local payment intent for providerIntentId=${intent.id}`,
                  processedAt: new Date()
                }
              });

              return reply.send({ received: true, drift: true });
            }

            logStateTransition(app.log, {
              domain: "payment",
              entityId: syncResult.paymentIntentId!,
              event: "stripe_webhook_sync",
              to: "succeeded",
              source: "webhook",
              metadata: {
                webhookEventId: event.id,
                providerIntentId: intent.id
              }
            });
            break;
          }
          case "payment_intent.processing": {
            const intent = event.data.object as Stripe.PaymentIntent;
            const syncResult = await syncPaymentStateByProviderIntent(intent.id, "processing");

            if (!syncResult.matched) {
              logStateDrift(app.log, {
                domain: "payment",
                reason: "Webhook payment_intent.processing did not match local payment intent",
                details: {
                  webhookEventId: event.id,
                  providerIntentId: intent.id
                }
              });
            }
            break;
          }
          case "payment_intent.payment_failed": {
            const intent = event.data.object as Stripe.PaymentIntent;
            const syncResult = await syncPaymentStateByProviderIntent(intent.id, "failed");

            if (!syncResult.matched) {
              logStateDrift(app.log, {
                domain: "payment",
                reason: "Webhook payment_intent.payment_failed did not match local payment intent",
                details: {
                  webhookEventId: event.id,
                  providerIntentId: intent.id
                }
              });
            }
            break;
          }
          case "payment_intent.requires_action":
          case "payment_intent.created": {
            const intent = event.data.object as Stripe.PaymentIntent;
            await syncPaymentStateByProviderIntent(intent.id, "requires_payment_method");
            break;
          }
          default:
            shouldMarkIgnored = true;
            break;
        }

        await app.prisma.webhookEvent.update({
          where: { id: persistedWebhookEvent.id },
          data: {
            status: shouldMarkIgnored ? "ignored" : "processed",
            processedAt: new Date()
          }
        });
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Webhook processing failed";

        await app.prisma.webhookEvent.update({
          where: { id: persistedWebhookEvent.id },
          data: {
            status: "failed",
            errorMessage: message,
            processedAt: new Date()
          }
        });

        throw error;
      }

      return reply.send({ received: true });
    }
  );

  app.post("/payments/intent", async (request, reply) => {
    const input = createIntentSchema.parse(request.body);

    const checkoutSession = await app.prisma.checkoutSession.findUnique({
      where: { id: input.checkoutSessionId },
      include: {
        cart: true
      }
    });

    if (!checkoutSession) {
      return reply.notFound("Checkout session not found");
    }

    if (checkoutSession.status !== "started") {
      return reply.badRequest("Checkout session is not payable");
    }

    if (checkoutSession.cart.token !== input.cartToken) {
      return reply.forbidden("Cart token does not match checkout session");
    }

    const existing = await app.prisma.paymentIntent.findUnique({
      where: {
        checkoutSessionId: checkoutSession.id
      }
    });

    if (existing) {
      let syncedStatus = existing.status;
      let clientSecret: string | null = null;

      if (existing.provider === "stripe" && provider.getIntent) {
        const latestIntent = await provider.getIntent(existing.providerIntentId);
        syncedStatus = latestIntent.status;
        clientSecret = latestIntent.clientSecret ?? null;

        if (latestIntent.status !== existing.status) {
          await app.prisma.paymentIntent.update({
            where: { id: existing.id },
            data: {
              status: latestIntent.status
            }
          });
        }
      }

      return {
        success: true,
        data: {
          ...existing,
          status: syncedStatus,
          clientSecret
        }
      };
    }

    const providerIntent = await provider.createIntent({
      checkoutSessionId: checkoutSession.id,
      amount: checkoutSession.grandTotal.toString(),
      currency: checkoutSession.currency
    });

    const intent = await app.prisma.paymentIntent.create({
      data: {
        checkoutSessionId: checkoutSession.id,
        provider: providerIntent.provider,
        providerIntentId: providerIntent.providerIntentId,
        status: providerIntent.status,
        amount: checkoutSession.grandTotal,
        currency: checkoutSession.currency
      }
    });

    return {
      success: true,
      data: {
        ...intent,
        clientSecret: providerIntent.clientSecret ?? null
      }
    };
  });

  app.post("/payments/confirm", async (request, reply) => {
    const input = confirmIntentSchema.parse(request.body);

    const intent = await app.prisma.paymentIntent.findUnique({
      where: {
        id: input.paymentIntentId
      },
      include: {
        checkoutSession: {
          include: {
            cart: true
          }
        }
      }
    });

    if (!intent) {
      return reply.notFound("Payment intent not found");
    }

    if (intent.checkoutSession.cart.token !== input.cartToken) {
      return reply.forbidden("Cart token does not match payment intent");
    }

    if (intent.status === "succeeded") {
      return {
        success: true,
        data: intent
      };
    }

    const confirmedIntent = await provider.confirmIntent({
      providerIntentId: intent.providerIntentId,
      testPaymentMethodId: input.testPaymentMethodId
    });

    const updatedIntent = await app.prisma.paymentIntent.update({
      where: { id: intent.id },
      data: {
        status: confirmedIntent.status
      }
    });

    logStateTransition(app.log, {
      domain: "payment",
      entityId: updatedIntent.id,
      event: "confirm",
      from: intent.status,
      to: updatedIntent.status,
      source: "api",
      metadata: {
        provider: updatedIntent.provider,
        providerIntentId: updatedIntent.providerIntentId
      }
    });

    return {
      success: true,
      data: updatedIntent
    };
  });
};
