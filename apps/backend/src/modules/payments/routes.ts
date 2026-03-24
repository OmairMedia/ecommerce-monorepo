import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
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

    return {
      success: true,
      data: updatedIntent
    };
  });
};
