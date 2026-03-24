import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../app.js";

function readJson<T>(payload: string): T {
  return JSON.parse(payload) as T;
}

describe("e2e checkout cancellation releases stock reservations", () => {
  let app: FastifyInstance;
  let productId: string | null = null;
  let cartId: string | null = null;
  let checkoutSessionId: string | null = null;

  beforeAll(async () => {
    app = await createApp();
    await app.ready();
  });

  afterAll(async () => {
    if (checkoutSessionId) {
      await app.prisma.checkoutSession.delete({ where: { id: checkoutSessionId } }).catch(() => null);
    }

    if (cartId) {
      await app.prisma.cart.delete({ where: { id: cartId } }).catch(() => null);
    }

    if (productId) {
      await app.prisma.product.delete({ where: { id: productId } }).catch(() => null);
    }

    await app.close();
  });

  it("releases reserved inventory when checkout session is cancelled", async () => {
    const product = await app.prisma.product.create({
      data: {
        name: "E2E Cancel Checkout Product",
        slug: `e2e-cancel-checkout-${Date.now()}`,
        description: "Temporary product for cancellation flow",
        status: "published",
        variants: {
          create: [
            {
              sku: `E2E-CANCEL-${Date.now()}`,
              title: "E2E Cancel Variant",
              price: 20.0,
              stockOnHand: 10,
              stockReserved: 0
            }
          ]
        }
      },
      include: {
        variants: true
      }
    });

    productId = product.id;
    const variant = product.variants[0];
    expect(variant).toBeTruthy();
    if (!variant) {
      return;
    }

    const sessionResponse = await app.inject({
      method: "POST",
      url: "/api/v1/cart/session",
      payload: {}
    });
    const sessionPayload = readJson<{ data: { cartToken: string; cart: { id: string } } }>(
      sessionResponse.payload
    );
    const cartToken = sessionPayload.data.cartToken;
    cartId = sessionPayload.data.cart.id;

    await app.inject({
      method: "POST",
      url: "/api/v1/cart/items",
      payload: {
        cartToken,
        variantId: variant.id,
        quantity: 3
      }
    });

    const checkoutResponse = await app.inject({
      method: "POST",
      url: "/api/v1/checkout/session",
      payload: {
        cartToken,
        email: "cancel-e2e@local.test",
        shippingAddress: {
          line1: "1 Cancel Road",
          city: "Cancel City",
          state: "TS",
          postalCode: "40001",
          country: "US"
        }
      }
    });
    expect(checkoutResponse.statusCode).toBe(200);

    const checkoutPayload = readJson<{ data: { id: string } }>(checkoutResponse.payload);
    checkoutSessionId = checkoutPayload.data.id;

    const reservedVariant = await app.prisma.productVariant.findUnique({ where: { id: variant.id } });
    expect(reservedVariant?.stockReserved).toBe(3);

    const cancelResponse = await app.inject({
      method: "POST",
      url: `/api/v1/checkout/session/${checkoutSessionId}/cancel`,
      payload: {
        cartToken
      }
    });

    expect(cancelResponse.statusCode).toBe(200);

    const updatedVariant = await app.prisma.productVariant.findUnique({ where: { id: variant.id } });
    const updatedCheckout = await app.prisma.checkoutSession.findUnique({
      where: { id: checkoutSessionId }
    });

    expect(updatedVariant?.stockReserved).toBe(0);
    expect(updatedVariant?.stockOnHand).toBe(10);
    expect(updatedCheckout?.status).toBe("cancelled");
    expect(updatedCheckout?.inventoryReservedAt).toBeNull();
  });
});
