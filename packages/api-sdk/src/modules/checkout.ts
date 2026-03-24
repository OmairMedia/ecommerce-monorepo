import type { ApiFetch } from "../client";
import type { ApiEnvelope, CreateCheckoutSessionInput, Order, CheckoutSession } from "../types";

export function createCheckoutApi(request: ApiFetch) {
  return {
    createSession(input: CreateCheckoutSessionInput) {
      return request<ApiEnvelope<CheckoutSession>>("/checkout/session", {
        method: "POST",
        body: input
      });
    },

    getSession(id: string) {
      return request<ApiEnvelope<CheckoutSession & { cart: unknown }>>(`/checkout/session/${id}`);
    },

    cancelSession(input: { sessionId: string; cartToken: string }) {
      return request<ApiEnvelope<{ id: string; status: "cancelled" }>>(
        `/checkout/session/${input.sessionId}/cancel`,
        {
          method: "POST",
          body: {
            cartToken: input.cartToken
          }
        }
      );
    },

    placeOrder(input: { sessionId: string; cartToken: string }) {
      return request<ApiEnvelope<Order>>(`/checkout/session/${input.sessionId}/place-order`, {
        method: "POST",
        body: {
          cartToken: input.cartToken
        }
      });
    }
  };
}
