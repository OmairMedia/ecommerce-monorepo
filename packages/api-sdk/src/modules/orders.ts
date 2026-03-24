import type { ApiFetch } from "../client";
import type { ApiEnvelope, Order } from "../types";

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
    }
  };
}
