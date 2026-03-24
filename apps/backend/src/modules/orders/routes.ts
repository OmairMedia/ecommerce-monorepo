import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";

const updateStatusSchema = z.object({
  status: z.enum(["pending", "paid", "fulfilled", "cancelled"])
});

export const orderRoutes: FastifyPluginAsync = async (app) => {
  app.get(
    "/admin/orders",
    { preHandler: app.requirePermission(["orders.manage"]) },
    async () => {
      const orders = await app.prisma.order.findMany({
        include: {
          items: true
        },
        orderBy: {
          createdAt: "desc"
        }
      });

      return {
        success: true,
        data: orders
      };
    }
  );

  app.get(
    "/admin/orders/:id",
    { preHandler: app.requirePermission(["orders.manage"]) },
    async (request, reply) => {
      const params = z.object({ id: z.string().uuid() }).parse(request.params);
      const order = await app.prisma.order.findUnique({
        where: { id: params.id },
        include: {
          items: true
        }
      });

      if (!order) {
        return reply.notFound("Order not found");
      }

      return {
        success: true,
        data: order
      };
    }
  );

  app.put(
    "/admin/orders/:id/status",
    { preHandler: app.requirePermission(["orders.manage"]) },
    async (request, reply) => {
      const params = z.object({ id: z.string().uuid() }).parse(request.params);
      const input = updateStatusSchema.parse(request.body);

      const paymentStatus = input.status === "paid" ? "paid" : undefined;
      const fulfillmentStatus = input.status === "fulfilled" ? "fulfilled" : undefined;

      const order = await app.prisma.order.update({
        where: { id: params.id },
        data: {
          status: input.status,
          paymentStatus,
          fulfillmentStatus
        },
        include: {
          items: true
        }
      });

      return reply.send({
        success: true,
        data: order
      });
    }
  );
};
