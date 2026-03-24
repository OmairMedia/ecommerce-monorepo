import Stripe from "stripe";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../app.js";

describe("e2e stripe webhook sync", () => {
  let app: FastifyInstance;
  let previousPaymentProvider: string | undefined;
  let previousStripeSecretKey: string | undefined;
  let previousStripeWebhookSecret: string | undefined;

  const created = {
    cartId: null as string | null,
    checkoutSessionId: null as string | null,
    paymentIntentId: null as string | null,
    orderId: null as string | null,
    webhookEventId: null as string | null
  };

  beforeAll(async () => {
    previousPaymentProvider = process.env.PAYMENT_PROVIDER;
    previousStripeSecretKey = process.env.STRIPE_SECRET_KEY;
    previousStripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    process.env.PAYMENT_PROVIDER = "stripe";
    process.env.STRIPE_SECRET_KEY = "sk_test_dummy";
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test_secret";

    app = await createApp();
    await app.ready();
  });

  afterAll(async () => {
    if (created.orderId) {
      await app.prisma.order.delete({ where: { id: created.orderId } }).catch(() => null);
    }

    if (created.webhookEventId) {
      await app.prisma.webhookEvent.delete({ where: { id: created.webhookEventId } }).catch(() => null);
    }

    if (created.paymentIntentId) {
      await app.prisma.paymentIntent.delete({ where: { id: created.paymentIntentId } }).catch(() => null);
    }

    if (created.checkoutSessionId) {
      await app.prisma.checkoutSession.delete({ where: { id: created.checkoutSessionId } }).catch(() => null);
    }

    if (created.cartId) {
      await app.prisma.cart.delete({ where: { id: created.cartId } }).catch(() => null);
    }

    await app.close();

    if (previousPaymentProvider === undefined) {
      delete process.env.PAYMENT_PROVIDER;
    } else {
      process.env.PAYMENT_PROVIDER = previousPaymentProvider;
    }

    if (previousStripeSecretKey === undefined) {
      delete process.env.STRIPE_SECRET_KEY;
    } else {
      process.env.STRIPE_SECRET_KEY = previousStripeSecretKey;
    }

    if (previousStripeWebhookSecret === undefined) {
      delete process.env.STRIPE_WEBHOOK_SECRET;
    } else {
      process.env.STRIPE_WEBHOOK_SECRET = previousStripeWebhookSecret;
    }
  });

  it("updates payment intent and order statuses on payment_intent.succeeded", async () => {
    const cart = await app.prisma.cart.create({
      data: {
        token: `stripe-e2e-${Date.now()}`,
        status: "active",
        currency: "USD"
      }
    });
    created.cartId = cart.id;

    const checkoutSession = await app.prisma.checkoutSession.create({
      data: {
        cartId: cart.id,
        status: "started",
        shippingMethod: "standard",
        email: "stripe-webhook@local.test",
        shippingAddress: {
          line1: "1 Stripe Street",
          city: "Stripe City",
          state: "TS",
          postalCode: "10001",
          country: "US"
        },
        billingAddress: {
          line1: "1 Stripe Street",
          city: "Stripe City",
          state: "TS",
          postalCode: "10001",
          country: "US"
        },
        subtotal: 50,
        discountTotal: 0,
        taxTotal: 0,
        shippingTotal: 0,
        grandTotal: 50,
        currency: "USD"
      }
    });
    created.checkoutSessionId = checkoutSession.id;

    const paymentIntent = await app.prisma.paymentIntent.create({
      data: {
        checkoutSessionId: checkoutSession.id,
        provider: "stripe",
        providerIntentId: "pi_test_webhook_success",
        status: "processing",
        amount: 50,
        currency: "USD"
      }
    });
    created.paymentIntentId = paymentIntent.id;

    const order = await app.prisma.order.create({
      data: {
        orderNumber: `ORD-WEBHOOK-${Date.now()}`,
        cartId: cart.id,
        checkoutSessionId: checkoutSession.id,
        paymentIntentId: paymentIntent.id,
        customerEmail: "stripe-webhook@local.test",
        shippingMethod: "standard",
        status: "pending",
        paymentStatus: "unpaid",
        fulfillmentStatus: "unfulfilled",
        subtotal: 50,
        discountTotal: 0,
        taxTotal: 0,
        shippingTotal: 0,
        grandTotal: 50,
        currency: "USD"
      }
    });
    created.orderId = order.id;

    const payload = JSON.stringify({
      id: "evt_test_webhook",
      object: "event",
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: "pi_test_webhook_success",
          object: "payment_intent",
          amount: 5000,
          currency: "usd",
          status: "succeeded"
        }
      }
    });

    const signature = Stripe.webhooks.generateTestHeaderString({
      payload,
      secret: "whsec_test_secret"
    });

    const response = await app.inject({
      method: "POST",
      url: "/api/v1/payments/webhooks/stripe",
      headers: {
        "content-type": "application/json",
        "stripe-signature": signature
      },
      payload
    });

    expect(response.statusCode).toBe(200);

    const duplicateResponse = await app.inject({
      method: "POST",
      url: "/api/v1/payments/webhooks/stripe",
      headers: {
        "content-type": "application/json",
        "stripe-signature": signature
      },
      payload
    });

    expect(duplicateResponse.statusCode).toBe(200);
    expect(JSON.parse(duplicateResponse.payload)).toMatchObject({
      received: true,
      duplicate: true
    });

    const updatedPaymentIntent = await app.prisma.paymentIntent.findUnique({
      where: { id: paymentIntent.id }
    });
    const updatedOrder = await app.prisma.order.findUnique({
      where: { id: order.id }
    });
    const webhookEvent = await app.prisma.webhookEvent.findUnique({
      where: {
        provider_eventId: {
          provider: "stripe",
          eventId: "evt_test_webhook"
        }
      }
    });

    created.webhookEventId = webhookEvent?.id ?? null;

    expect(updatedPaymentIntent?.status).toBe("succeeded");
    expect(updatedOrder?.paymentStatus).toBe("paid");
    expect(updatedOrder?.status).toBe("paid");
    expect(webhookEvent?.status).toBe("processed");
  });
});
