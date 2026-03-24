import type { FastifyPluginAsync } from "fastify";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { calculateCartTotals } from "../cart/service.js";
import { buildOrderItems, generateOrderNumber } from "../orders/service.js";

const addressSchema = z.object({
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  postalCode: z.string().min(1),
  country: z.string().min(1)
});

const createSessionSchema = z.object({
  cartToken: z.string().min(1),
  email: z.string().email(),
  shippingAddress: addressSchema,
  billingAddress: addressSchema.optional()
});

const placeOrderSchema = z.object({
  cartToken: z.string().min(1)
});

const cartInclude = {
  items: {
    include: {
      variant: {
        include: {
          product: true
        }
      }
    }
  }
} as const;

async function reserveInventoryForCart(
  tx: Prisma.TransactionClient,
  cart: {
    items: Array<{
      quantity: number;
      variantId: string;
    }>;
  }
) {
  for (const item of cart.items) {
    const variant = await tx.productVariant.findUnique({
      where: { id: item.variantId }
    });

    if (!variant) {
      return {
        ok: false,
        message: "Variant not found"
      };
    }

    const available = variant.stockOnHand - variant.stockReserved;
    if (available < item.quantity) {
      return {
        ok: false,
        message: `Insufficient stock for SKU ${variant.sku}`
      };
    }

    const updateResult = await tx.productVariant.updateMany({
      where: {
        id: variant.id,
        stockReserved: variant.stockReserved,
        stockOnHand: {
          gte: variant.stockReserved + item.quantity
        }
      },
      data: {
        stockReserved: {
          increment: item.quantity
        }
      }
    });

    if (updateResult.count === 0) {
      return {
        ok: false,
        message: `Stock changed while reserving SKU ${variant.sku}, please retry`
      };
    }
  }

  return {
    ok: true as const
  };
}

async function releaseInventoryForCart(
  tx: Prisma.TransactionClient,
  cart: {
    items: Array<{
      quantity: number;
      variantId: string;
    }>;
  }
) {
  for (const item of cart.items) {
    await tx.productVariant.updateMany({
      where: {
        id: item.variantId,
        stockReserved: {
          gte: item.quantity
        }
      },
      data: {
        stockReserved: {
          decrement: item.quantity
        }
      }
    });
  }
}

export const checkoutRoutes: FastifyPluginAsync = async (app) => {
  app.post("/checkout/session", async (request, reply) => {
    const input = createSessionSchema.parse(request.body);

    const cart = await app.prisma.cart.findUnique({
      where: { token: input.cartToken },
      include: cartInclude
    });

    if (!cart) {
      return reply.notFound("Cart not found");
    }

    if (cart.items.length === 0) {
      return reply.badRequest("Cannot create checkout session from an empty cart");
    }

    const existingStartedSession = await app.prisma.checkoutSession.findFirst({
      where: {
        cartId: cart.id,
        status: "started"
      }
    });

    if (existingStartedSession) {
      return {
        success: true,
        data: existingStartedSession
      };
    }

    const totals = calculateCartTotals(
      cart.items.map((item) => ({
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice)
      }))
    );

    let checkoutSession;

    try {
      checkoutSession = await app.prisma.$transaction(async (tx) => {
        const reservationResult = await reserveInventoryForCart(tx, cart);

        if (!reservationResult.ok) {
          throw new Error(reservationResult.message);
        }

        return tx.checkoutSession.create({
          data: {
            cartId: cart.id,
            status: "started",
            email: input.email,
            shippingAddress: input.shippingAddress,
            billingAddress: input.billingAddress || input.shippingAddress,
            subtotal: totals.subtotal,
            discountTotal: totals.discountTotal,
            taxTotal: totals.taxTotal,
            shippingTotal: totals.shippingTotal,
            grandTotal: totals.grandTotal,
            currency: cart.currency,
            inventoryReservedAt: new Date()
          }
        });
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unable to reserve inventory";
      return reply.conflict(message);
    }

    return {
      success: true,
      data: checkoutSession
    };
  });

  app.get("/checkout/session/:id", async (request, reply) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);

    const checkoutSession = await app.prisma.checkoutSession.findUnique({
      where: { id: params.id },
      include: {
        cart: {
          include: cartInclude
        }
      }
    });

    if (!checkoutSession) {
      return reply.notFound("Checkout session not found");
    }

    return {
      success: true,
      data: checkoutSession
    };
  });

  app.post("/checkout/session/:id/cancel", async (request, reply) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const input = placeOrderSchema.parse(request.body);

    const checkoutSession = await app.prisma.checkoutSession.findUnique({
      where: { id: params.id },
      include: {
        cart: {
          include: cartInclude
        }
      }
    });

    if (!checkoutSession) {
      return reply.notFound("Checkout session not found");
    }

    if (checkoutSession.status !== "started") {
      return reply.badRequest("Checkout session is not cancellable");
    }

    if (checkoutSession.cart.token !== input.cartToken) {
      return reply.forbidden("Cart token does not match checkout session");
    }

    await app.prisma.$transaction(async (tx) => {
      if (checkoutSession.inventoryReservedAt) {
        await releaseInventoryForCart(tx, checkoutSession.cart);
      }

      await tx.checkoutSession.update({
        where: { id: checkoutSession.id },
        data: {
          status: "cancelled",
          inventoryReservedAt: null
        }
      });

      await tx.paymentIntent.updateMany({
        where: {
          checkoutSessionId: checkoutSession.id,
          status: {
            in: ["requires_payment_method", "processing"]
          }
        },
        data: {
          status: "failed"
        }
      });
    });

    return {
      success: true,
      data: {
        id: checkoutSession.id,
        status: "cancelled"
      }
    };
  });

  app.post("/checkout/session/:id/place-order", async (request, reply) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const input = placeOrderSchema.parse(request.body);

    const checkoutSession = await app.prisma.checkoutSession.findUnique({
      where: { id: params.id },
      include: {
        cart: {
          include: cartInclude
        }
      }
    });

    if (!checkoutSession) {
      return reply.notFound("Checkout session not found");
    }

    if (checkoutSession.status !== "started") {
      return reply.badRequest("Checkout session is not in placeable state");
    }

    if (checkoutSession.cart.token !== input.cartToken) {
      return reply.forbidden("Cart token does not match checkout session");
    }

    if (checkoutSession.cart.items.length === 0) {
      return reply.badRequest("Cannot place order from empty cart");
    }

    const paymentIntent = await app.prisma.paymentIntent.findUnique({
      where: {
        checkoutSessionId: checkoutSession.id
      }
    });

    if (!paymentIntent || paymentIntent.status !== "succeeded") {
      return reply.badRequest("Payment is not confirmed for this checkout session");
    }

    const orderItems = buildOrderItems(
      checkoutSession.cart.items.map((item) => ({
        variantId: item.variantId,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        productName: item.variant.product.name,
        sku: item.variant.sku
      }))
    );

    const order = await app.prisma.$transaction(async (tx) => {
      const createdOrder = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          cartId: checkoutSession.cart.id,
          checkoutSessionId: checkoutSession.id,
          customerEmail: checkoutSession.email,
          paymentIntentId: paymentIntent.id,
          status: "pending",
          paymentStatus: "unpaid",
          fulfillmentStatus: "unfulfilled",
          subtotal: checkoutSession.subtotal,
          discountTotal: checkoutSession.discountTotal,
          taxTotal: checkoutSession.taxTotal,
          shippingTotal: checkoutSession.shippingTotal,
          grandTotal: checkoutSession.grandTotal,
          currency: checkoutSession.currency,
          items: {
            create: orderItems
          }
        },
        include: {
          items: true
        }
      });

      await tx.checkoutSession.update({
        where: { id: checkoutSession.id },
        data: {
          status: "completed",
          inventoryReservedAt: null
        }
      });

      for (const item of checkoutSession.cart.items) {
        const stockUpdate = await tx.productVariant.updateMany({
          where: {
            id: item.variantId,
            stockReserved: {
              gte: item.quantity
            },
            stockOnHand: {
              gte: item.quantity
            }
          },
          data: {
            stockReserved: {
              decrement: item.quantity
            },
            stockOnHand: {
              decrement: item.quantity
            }
          }
        });

        if (stockUpdate.count === 0) {
          throw new Error("Unable to commit inventory reservation for order");
        }
      }

      await tx.cart.update({
        where: { id: checkoutSession.cart.id },
        data: {
          status: "converted"
        }
      });

      return createdOrder;
    });

    return {
      success: true,
      data: order
    };
  });
};
