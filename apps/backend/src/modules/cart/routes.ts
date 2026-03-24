import { randomUUID } from "node:crypto";
import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { calculateCartTotals, mergeQuantity, normalizeQuantity } from "./service.js";

const sessionSchema = z.object({
  cartToken: z.string().optional()
});

const addItemSchema = z.object({
  cartToken: z.string().optional(),
  variantId: z.string().uuid(),
  quantity: z.number().int().positive().default(1)
});

const updateItemSchema = z.object({
  cartToken: z.string().optional(),
  quantity: z.number().int().positive()
});

const removeItemSchema = z.object({
  cartToken: z.string().optional()
});

function resolveCartToken(input: {
  bodyToken?: string;
  queryToken?: string;
  headerToken?: string;
}) {
  return input.bodyToken || input.queryToken || input.headerToken;
}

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

export const cartRoutes: FastifyPluginAsync = async (app) => {
  app.post("/cart/session", async (request) => {
    const input = sessionSchema.parse(request.body || {});
    const headerToken = request.headers["x-cart-token"];
    const cartToken = resolveCartToken({
      bodyToken: input.cartToken,
      headerToken: typeof headerToken === "string" ? headerToken : undefined
    }) || randomUUID();

    const cart = await app.prisma.cart.upsert({
      where: { token: cartToken },
      update: {},
      create: {
        token: cartToken,
        status: "active"
      },
      include: cartInclude
    });

    const totals = calculateCartTotals(
      cart.items.map((item) => ({
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice)
      }))
    );

    return {
      success: true,
      data: {
        cartToken,
        cart,
        totals
      }
    };
  });

  app.get("/cart", async (request, reply) => {
    const query = z.object({ cartToken: z.string().optional() }).parse(request.query || {});
    const headerToken = request.headers["x-cart-token"];
    const cartToken = resolveCartToken({
      queryToken: query.cartToken,
      headerToken: typeof headerToken === "string" ? headerToken : undefined
    });

    if (!cartToken) {
      return reply.badRequest("Missing cart token");
    }

    const cart = await app.prisma.cart.findUnique({
      where: { token: cartToken },
      include: cartInclude
    });

    if (!cart) {
      return reply.notFound("Cart not found");
    }

    const totals = calculateCartTotals(
      cart.items.map((item) => ({
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice)
      }))
    );

    return {
      success: true,
      data: {
        cartToken,
        cart,
        totals
      }
    };
  });

  app.post("/cart/items", async (request, reply) => {
    const input = addItemSchema.parse(request.body);
    const headerToken = request.headers["x-cart-token"];
    const cartToken = resolveCartToken({
      bodyToken: input.cartToken,
      headerToken: typeof headerToken === "string" ? headerToken : undefined
    }) || randomUUID();

    const variant = await app.prisma.productVariant.findUnique({
      where: { id: input.variantId }
    });

    if (!variant) {
      return reply.notFound("Variant not found");
    }

    const cart = await app.prisma.cart.upsert({
      where: { token: cartToken },
      update: {},
      create: {
        token: cartToken,
        status: "active"
      }
    });

    const existingItem = await app.prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        variantId: input.variantId
      }
    });

    const requestedQuantity = normalizeQuantity(input.quantity);
    const existingQuantity = existingItem?.quantity || 0;
    const newQuantity = existingQuantity + requestedQuantity;

    if (newQuantity > variant.stockOnHand) {
      return reply.conflict("Requested quantity exceeds available stock");
    }

    if (existingItem) {
      await app.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: {
          quantity: mergeQuantity(existingItem.quantity, requestedQuantity)
        }
      });
    } else {
      await app.prisma.cartItem.create({
        data: {
          cartId: cart.id,
          variantId: input.variantId,
          quantity: requestedQuantity,
          unitPrice: variant.price
        }
      });
    }

    const updatedCart = await app.prisma.cart.findUnique({
      where: { id: cart.id },
      include: cartInclude
    });

    const totals = calculateCartTotals(
      (updatedCart?.items || []).map((item) => ({
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice)
      }))
    );

    return {
      success: true,
      data: {
        cartToken,
        cart: updatedCart,
        totals
      }
    };
  });

  app.put("/cart/items/:id", async (request, reply) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const input = updateItemSchema.parse(request.body);
    const headerToken = request.headers["x-cart-token"];
    const cartToken = resolveCartToken({
      bodyToken: input.cartToken,
      headerToken: typeof headerToken === "string" ? headerToken : undefined
    });

    if (!cartToken) {
      return reply.badRequest("Missing cart token");
    }

    const cart = await app.prisma.cart.findUnique({ where: { token: cartToken } });
    if (!cart) {
      return reply.notFound("Cart not found");
    }

    const existingItem = await app.prisma.cartItem.findUnique({ where: { id: params.id } });
    if (!existingItem || existingItem.cartId !== cart.id) {
      return reply.notFound("Cart item not found");
    }

    const variant = await app.prisma.productVariant.findUnique({
      where: { id: existingItem.variantId }
    });

    if (!variant) {
      return reply.notFound("Variant not found");
    }

    const requestedQuantity = normalizeQuantity(input.quantity);
    if (requestedQuantity > variant.stockOnHand) {
      return reply.conflict("Requested quantity exceeds available stock");
    }

    await app.prisma.cartItem.update({
      where: { id: params.id },
      data: {
        quantity: requestedQuantity
      }
    });

    const updatedCart = await app.prisma.cart.findUnique({
      where: { id: cart.id },
      include: cartInclude
    });

    const totals = calculateCartTotals(
      (updatedCart?.items || []).map((item) => ({
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice)
      }))
    );

    return {
      success: true,
      data: {
        cartToken,
        cart: updatedCart,
        totals
      }
    };
  });

  app.delete("/cart/items/:id", async (request, reply) => {
    const params = z.object({ id: z.string().uuid() }).parse(request.params);
    const input = removeItemSchema.parse(request.body || {});
    const headerToken = request.headers["x-cart-token"];
    const cartToken = resolveCartToken({
      bodyToken: input.cartToken,
      headerToken: typeof headerToken === "string" ? headerToken : undefined
    });

    if (!cartToken) {
      return reply.badRequest("Missing cart token");
    }

    const cart = await app.prisma.cart.findUnique({ where: { token: cartToken } });
    if (!cart) {
      return reply.notFound("Cart not found");
    }

    const existingItem = await app.prisma.cartItem.findUnique({ where: { id: params.id } });
    if (!existingItem || existingItem.cartId !== cart.id) {
      return reply.notFound("Cart item not found");
    }

    await app.prisma.cartItem.delete({ where: { id: params.id } });

    const updatedCart = await app.prisma.cart.findUnique({
      where: { id: cart.id },
      include: cartInclude
    });

    const totals = calculateCartTotals(
      (updatedCart?.items || []).map((item) => ({
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice)
      }))
    );

    return {
      success: true,
      data: {
        cartToken,
        cart: updatedCart,
        totals
      }
    };
  });
};
