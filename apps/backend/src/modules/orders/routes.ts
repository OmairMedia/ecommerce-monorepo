import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { logStateTransition } from "../../lib/observability.js";

const updateStatusSchema = z.object({
  status: z.enum(["pending", "paid", "fulfilled", "cancelled"])
});

const updateShipmentStatusSchema = z.object({
  shipmentStatus: z.enum(["pending", "delivered"])
});

const createShipmentEventSchema = z.object({
  type: z.enum(["packed", "out_for_delivery", "delivered"]),
  note: z.string().max(500).optional()
});

export const orderRoutes: FastifyPluginAsync = async (app) => {
  app.get(
    "/admin/orders",
    { preHandler: app.requirePermission(["orders.manage"]) },
    async () => {
      const orders = await app.prisma.order.findMany({
        include: {
          items: true,
          shipmentEvents: {
            orderBy: {
              createdAt: "asc"
            }
          }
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
          items: true,
          shipmentEvents: {
            orderBy: {
              createdAt: "asc"
            }
          }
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

      logStateTransition(app.log, {
        domain: "order",
        entityId: order.id,
        event: "admin_status_update",
        to: order.status,
        source: "api",
        metadata: {
          paymentStatus: order.paymentStatus,
          fulfillmentStatus: order.fulfillmentStatus
        }
      });

      return reply.send({
        success: true,
        data: order
      });
    }
  );

  app.put(
    "/admin/orders/:id/shipment-status",
    { preHandler: app.requirePermission(["orders.manage"]) },
    async (request, reply) => {
      const params = z.object({ id: z.string().uuid() }).parse(request.params);
      const input = updateShipmentStatusSchema.parse(request.body);

      const order = await app.prisma.order.update({
        where: { id: params.id },
        data: {
          fulfillmentStatus: input.shipmentStatus === "delivered" ? "fulfilled" : "unfulfilled",
          status: input.shipmentStatus === "delivered" ? "fulfilled" : undefined
        },
        include: {
          items: true,
          shipmentEvents: true
        }
      });

      if (input.shipmentStatus === "delivered") {
        await app.prisma.shipmentEvent.create({
          data: {
            orderId: order.id,
            type: "delivered",
            note: "Marked delivered from shipment status endpoint"
          }
        });
      }

      logStateTransition(app.log, {
        domain: "shipment",
        entityId: order.id,
        event: "admin_shipment_status_update",
        to: input.shipmentStatus,
        source: "api",
        metadata: {
          fulfillmentStatus: order.fulfillmentStatus
        }
      });

      return reply.send({
        success: true,
        data: order
      });
    }
  );

  app.get(
    "/admin/orders/:id/shipment-events",
    { preHandler: app.requirePermission(["orders.manage"]) },
    async (request, reply) => {
      const params = z.object({ id: z.string().uuid() }).parse(request.params);

      const order = await app.prisma.order.findUnique({
        where: { id: params.id }
      });

      if (!order) {
        return reply.notFound("Order not found");
      }

      const shipmentEvents = await app.prisma.shipmentEvent.findMany({
        where: { orderId: params.id },
        orderBy: {
          createdAt: "asc"
        }
      });

      return {
        success: true,
        data: shipmentEvents
      };
    }
  );

  app.post(
    "/admin/orders/:id/shipment-events",
    { preHandler: app.requirePermission(["orders.manage"]) },
    async (request, reply) => {
      const params = z.object({ id: z.string().uuid() }).parse(request.params);
      const input = createShipmentEventSchema.parse(request.body);

      const order = await app.prisma.order.findUnique({
        where: { id: params.id }
      });

      if (!order) {
        return reply.notFound("Order not found");
      }

      const shipmentEvent = await app.prisma.shipmentEvent.create({
        data: {
          orderId: params.id,
          type: input.type,
          note: input.note
        }
      });

      if (input.type === "delivered") {
        await app.prisma.order.update({
          where: { id: params.id },
          data: {
            fulfillmentStatus: "fulfilled",
            status: order.status === "cancelled" ? "cancelled" : "fulfilled"
          }
        });
      }

      logStateTransition(app.log, {
        domain: "shipment",
        entityId: params.id,
        event: "shipment_event_created",
        to: input.type,
        source: "api",
        metadata: {
          shipmentEventId: shipmentEvent.id
        }
      });

      return reply.send({
        success: true,
        data: shipmentEvent
      });
    }
  );
};
