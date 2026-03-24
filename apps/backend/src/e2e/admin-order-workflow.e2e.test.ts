import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../app.js";

type CreatedEntities = {
  productId: string | null;
  cartId: string | null;
  checkoutSessionId: string | null;
  orderId: string | null;
  customerUserId: string | null;
};

function readJson<T>(payload: string): T {
  return JSON.parse(payload) as T;
}

describe("e2e admin order workflow", () => {
  let app: FastifyInstance;
  const created: CreatedEntities = {
    productId: null,
    cartId: null,
    checkoutSessionId: null,
    orderId: null,
    customerUserId: null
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

    if (created.customerUserId) {
      await app.prisma.user.delete({ where: { id: created.customerUserId } });
    }

    await app.close();
  });

  it("enforces permissions and supports admin status transitions", async () => {
    const product = await app.prisma.product.create({
      data: {
        name: "E2E Admin Order Product",
        slug: `e2e-admin-order-product-${Date.now()}`,
        description: "Temporary product for admin order workflow test",
        status: "published",
        variants: {
          create: [
            {
              sku: `E2E-ADMIN-${Date.now()}`,
              title: "E2E Admin Variant",
              price: 15.0,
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

    created.productId = product.id;
    const variant = product.variants[0];
    expect(variant).toBeTruthy();
    if (!variant) {
      return;
    }

    const createCartResponse = await app.inject({
      method: "POST",
      url: "/api/v1/cart/session",
      payload: {}
    });
    const createCartPayload = readJson<{ data: { cartToken: string; cart: { id: string } } }>(
      createCartResponse.payload
    );
    const cartToken = createCartPayload.data.cartToken;
    created.cartId = createCartPayload.data.cart.id;

    await app.inject({
      method: "POST",
      url: "/api/v1/cart/items",
      payload: {
        cartToken,
        variantId: variant.id,
        quantity: 1
      }
    });

    const checkoutResponse = await app.inject({
      method: "POST",
      url: "/api/v1/checkout/session",
      payload: {
        cartToken,
        shippingMethod: "anonymous",
        email: "admin-order-e2e@local.test"
      }
    });
    const checkoutPayload = readJson<{ data: { id: string } }>(checkoutResponse.payload);
    const checkoutSessionId = checkoutPayload.data.id;
    created.checkoutSessionId = checkoutSessionId;

    const intentResponse = await app.inject({
      method: "POST",
      url: "/api/v1/payments/intent",
      payload: {
        checkoutSessionId,
        cartToken
      }
    });
    const intentPayload = readJson<{ data: { id: string } }>(intentResponse.payload);

    await app.inject({
      method: "POST",
      url: "/api/v1/payments/confirm",
      payload: {
        paymentIntentId: intentPayload.data.id,
        cartToken
      }
    });

    const orderResponse = await app.inject({
      method: "POST",
      url: `/api/v1/checkout/session/${checkoutSessionId}/place-order`,
      payload: {
        cartToken
      }
    });
    const orderPayload = readJson<{ data: { id: string } }>(orderResponse.payload);
    created.orderId = orderPayload.data.id;

    const createdOrder = await app.prisma.order.findUnique({ where: { id: created.orderId } });
    expect(createdOrder?.shippingMethod).toBe("anonymous");

    const customerEmail = `customer-${Date.now()}@local.test`;
    const registerCustomerResponse = await app.inject({
      method: "POST",
      url: "/api/v1/auth/register",
      payload: {
        email: customerEmail,
        password: "password123",
        firstName: "Customer",
        lastName: "User"
      }
    });
    const registerCustomerPayload = readJson<{ data: { id: string } }>(
      registerCustomerResponse.payload
    );
    created.customerUserId = registerCustomerPayload.data.id;

    const customerLoginResponse = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: {
        email: customerEmail,
        password: "password123"
      }
    });
    const customerLoginPayload = readJson<{ data: { accessToken: string } }>(
      customerLoginResponse.payload
    );

    const customerAdminListResponse = await app.inject({
      method: "GET",
      url: "/api/v1/admin/orders",
      headers: {
        authorization: `Bearer ${customerLoginPayload.data.accessToken}`
      }
    });
    expect(customerAdminListResponse.statusCode).toBe(403);

    const adminRole = await app.prisma.role.findUnique({ where: { name: "admin" } });
    expect(adminRole).toBeTruthy();
    if (!adminRole) {
      return;
    }

    const ordersPermission = await app.prisma.permission.upsert({
      where: { key: "orders.manage" },
      update: {},
      create: { key: "orders.manage" }
    });

    await app.prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: ordersPermission.id
        }
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: ordersPermission.id
      }
    });

    const adminLoginResponse = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: {
        email: "admin@local.test",
        password: "password123"
      }
    });
    const adminLoginPayload = readJson<{ data: { accessToken: string } }>(adminLoginResponse.payload);

    const adminListResponse = await app.inject({
      method: "GET",
      url: "/api/v1/admin/orders",
      headers: {
        authorization: `Bearer ${adminLoginPayload.data.accessToken}`
      }
    });
    expect(adminListResponse.statusCode).toBe(200);

    const markPaidResponse = await app.inject({
      method: "PUT",
      url: `/api/v1/admin/orders/${created.orderId}/status`,
      headers: {
        authorization: `Bearer ${adminLoginPayload.data.accessToken}`
      },
      payload: {
        status: "paid"
      }
    });
    expect(markPaidResponse.statusCode).toBe(200);

    const markFulfilledResponse = await app.inject({
      method: "PUT",
      url: `/api/v1/admin/orders/${created.orderId}/status`,
      headers: {
        authorization: `Bearer ${adminLoginPayload.data.accessToken}`
      },
      payload: {
        status: "fulfilled"
      }
    });

    expect(markFulfilledResponse.statusCode).toBe(200);

    const markDeliveredResponse = await app.inject({
      method: "PUT",
      url: `/api/v1/admin/orders/${created.orderId}/shipment-status`,
      headers: {
        authorization: `Bearer ${adminLoginPayload.data.accessToken}`
      },
      payload: {
        shipmentStatus: "delivered"
      }
    });

    expect(markDeliveredResponse.statusCode).toBe(200);

    const addShipmentEventResponse = await app.inject({
      method: "POST",
      url: `/api/v1/admin/orders/${created.orderId}/shipment-events`,
      headers: {
        authorization: `Bearer ${adminLoginPayload.data.accessToken}`
      },
      payload: {
        type: "out_for_delivery",
        note: "Courier picked up the parcel"
      }
    });

    expect(addShipmentEventResponse.statusCode).toBe(200);

    const listShipmentEventResponse = await app.inject({
      method: "GET",
      url: `/api/v1/admin/orders/${created.orderId}/shipment-events`,
      headers: {
        authorization: `Bearer ${adminLoginPayload.data.accessToken}`
      }
    });

    expect(listShipmentEventResponse.statusCode).toBe(200);
    const listShipmentEventsPayload = readJson<{
      data: Array<{ type: string; note: string | null }>;
    }>(listShipmentEventResponse.payload);
    expect(listShipmentEventsPayload.data.length).toBeGreaterThan(0);
    expect(listShipmentEventsPayload.data.some((event) => event.type === "out_for_delivery")).toBe(true);

    const updatedOrder = await app.prisma.order.findUnique({
      where: { id: created.orderId! }
    });

    expect(updatedOrder?.status).toBe("fulfilled");
    expect(updatedOrder?.paymentStatus).toBe("paid");
    expect(updatedOrder?.fulfillmentStatus).toBe("fulfilled");
  });
});
