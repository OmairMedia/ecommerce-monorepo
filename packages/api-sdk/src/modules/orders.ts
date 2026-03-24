import type { ApiFetch } from "../client";
import type { ApiEnvelope, Order, ShipmentEvent } from "../types";

export function createOrderApi(request: ApiFetch) {
  return {
    adminList() {
      return request<ApiEnvelope<Order[]>>("/admin/orders");
    },

    adminGetById(id: string) {
      return request<ApiEnvelope<Order>>(`/admin/orders/${id}`);
    },

    adminUpdateStatus(id: string, status: "pending" | "paid" | "fulfilled" | "cancelled") {
      return request<ApiEnvelope<Order>>(`/admin/orders/${id}/status`, {
        method: "PUT",
        body: {
          status
        }
      });
    },

    adminUpdateShipmentStatus(id: string, shipmentStatus: "pending" | "delivered") {
      return request<ApiEnvelope<Order>>(`/admin/orders/${id}/shipment-status`, {
        method: "PUT",
        body: {
          shipmentStatus
        }
      });
    },

    adminListShipmentEvents(id: string) {
      return request<ApiEnvelope<ShipmentEvent[]>>(`/admin/orders/${id}/shipment-events`);
    },

    adminCreateShipmentEvent(input: {
      id: string;
      type: ShipmentEvent["type"];
      note?: string;
    }) {
      return request<ApiEnvelope<ShipmentEvent>>(`/admin/orders/${input.id}/shipment-events`, {
        method: "POST",
        body: {
          type: input.type,
          note: input.note
        }
      });
    }
  };
}
