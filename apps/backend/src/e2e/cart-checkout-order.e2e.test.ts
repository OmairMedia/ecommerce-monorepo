import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../app.js";

type CreatedEntities = {
  orderId: string | null;
  checkoutSessionId: string | null;
  cartId: string | null;
  cartToken: string | null;
  productId: string | null;
  variantId: string | null;
};

function readJson<T>(payload: string): T {
  return JSON.parse(payload) as T;
}

describe("e2e cart -> checkout -> order", () => {
  let app: FastifyInstance;
  const created: CreatedEntities = {
    orderId: null,
    checkoutSessionId: null,
    cartId: null,
    cartToken: null,
    productId: null,
    variantId: null
  };

  beforeAll(async () => {
    app = await createApp();
    await app.ready();
  });

  afterAll(async () => {
    if (created.orderId) {
      await app.prisma.order.delete({ where: { id: created.orderId } });
    }

    if (created.checkoutSessionId) {
      await app.prisma.checkoutSession.delete({ where: { id: created.checkoutSessionId } });
    }

    if (created.cartId) {
      await app.prisma.cart.delete({ where: { id: created.cartId } });
    }

    if (created.productId) {
      await app.prisma.product.delete({ where: { id: created.productId } });
    }

    await app.close();
  });

  it("creates an order from cart checkout flow", async () => {
    const product = await app.prisma.product.create({
      data: {
        name: "E2E Checkout Product",
        slug: `e2e-checkout-product-${Date.now()}`,
        description: "Temporary product for e2e checkout flow",
        status: "published",
        variants: {
          create: [
            {
              sku: `E2E-${Date.now()}`,
              title: "E2E Variant",
              price: 9.99,
              stockOnHand: 50,
              stockReserved: 0
            }
          ]
        }
      },
      include: {
        variants: true
      }
    });

    const variant = product.variants[0];

    expect(variant).toBeTruthy();
    if (!variant) {
      return;
    }

    created.productId = product.id;
    created.variantId = variant.id;

    const initialStockOnHand = variant.stockOnHand;

    const createSessionResponse = await app.inject({
      method: "POST",
      url: "/api/v1/cart/session",
      payload: {}
    });

    expect(createSessionResponse.statusCode).toBe(200);
    const createSessionPayload = readJson<{
      success: boolean;
      data: { cartToken: string; cart: { id: string } };
    }>(createSessionResponse.payload);

    expect(createSessionPayload.success).toBe(true);
    created.cartToken = createSessionPayload.data.cartToken;
    created.cartId = createSessionPayload.data.cart.id;

    const addItemResponse = await app.inject({
      method: "POST",
      url: "/api/v1/cart/items",
      payload: {
        cartToken: created.cartToken,
        variantId: variant.id,
        quantity: 2
      }
    });

    expect(addItemResponse.statusCode).toBe(200);
    const addItemPayload = readJson<{
      success: boolean;
      data: { cart: { items: Array<{ quantity: number; variantId: string }> } };
    }>(addItemResponse.payload);

    expect(addItemPayload.success).toBe(true);
    expect(addItemPayload.data.cart.items.length).toBe(1);
    expect(addItemPayload.data.cart.items[0]?.quantity).toBe(2);
    expect(addItemPayload.data.cart.items[0]?.variantId).toBe(variant.id);

    const checkoutResponse = await app.inject({
      method: "POST",
      url: "/api/v1/checkout/session",
      payload: {
        cartToken: created.cartToken,
        email: "checkout-e2e@local.test",
        shippingAddress: {
          line1: "123 Test Street",
          city: "Testville",
          state: "TS",
          postalCode: "12345",
          country: "US"
        }
      }
    });

    expect(checkoutResponse.statusCode).toBe(200);
    const checkoutPayload = readJson<{
      success: boolean;
      data: { id: string; status: string; grandTotal: string };
    }>(checkoutResponse.payload);

    expect(checkoutPayload.success).toBe(true);
    expect(checkoutPayload.data.status).toBe("started");
    created.checkoutSessionId = checkoutPayload.data.id;

    const paymentIntentResponse = await app.inject({
      method: "POST",
      url: "/api/v1/payments/intent",
      payload: {
        checkoutSessionId: created.checkoutSessionId,
        cartToken: created.cartToken
      }
    });

    expect(paymentIntentResponse.statusCode).toBe(200);
    const paymentIntentPayload = readJson<{
      success: boolean;
      data: { id: string; status: string };
    }>(paymentIntentResponse.payload);

    expect(paymentIntentPayload.success).toBe(true);
    expect(paymentIntentPayload.data.status).toBe("requires_payment_method");

    const confirmIntentResponse = await app.inject({
      method: "POST",
      url: "/api/v1/payments/confirm",
      payload: {
        paymentIntentId: paymentIntentPayload.data.id,
        cartToken: created.cartToken
      }
    });

    expect(confirmIntentResponse.statusCode).toBe(200);

    const placeOrderResponse = await app.inject({
      method: "POST",
      url: `/api/v1/checkout/session/${created.checkoutSessionId}/place-order`,
      payload: {
        cartToken: created.cartToken
      }
    });

    expect(placeOrderResponse.statusCode).toBe(200);
    const placeOrderPayload = readJson<{
      success: boolean;
      data: { id: string; status: string; items: Array<{ quantity: number }> };
    }>(placeOrderResponse.payload);

    expect(placeOrderPayload.success).toBe(true);
    expect(placeOrderPayload.data.status).toBe("pending");
    expect(placeOrderPayload.data.items.length).toBe(1);
    expect(placeOrderPayload.data.items[0]?.quantity).toBe(2);
    created.orderId = placeOrderPayload.data.id;

    const cart = await app.prisma.cart.findUnique({ where: { id: created.cartId! } });
    const checkoutSession = await app.prisma.checkoutSession.findUnique({
      where: { id: created.checkoutSessionId! }
    });
    const updatedVariant = await app.prisma.productVariant.findUnique({
      where: { id: variant.id }
    });

    expect(cart?.status).toBe("converted");
    expect(checkoutSession?.status).toBe("completed");
    expect(updatedVariant?.stockReserved).toBe(0);
    expect(updatedVariant?.stockOnHand).toBe(initialStockOnHand - 2);
  });
});
