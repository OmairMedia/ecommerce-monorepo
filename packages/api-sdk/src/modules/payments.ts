import type { ApiFetch } from "../client";
import type { ApiEnvelope, PaymentIntent } from "../types";

export function createPaymentApi(request: ApiFetch) {
  return {
    createIntent(input: { checkoutSessionId: string; cartToken: string }) {
      return request<ApiEnvelope<PaymentIntent>>("/payments/intent", {
        method: "POST",
        body: input
      });
    },

    confirmIntent(input: { paymentIntentId: string; cartToken: string }) {
      return request<ApiEnvelope<PaymentIntent>>("/payments/confirm", {
        method: "POST",
        body: input
      });
    }
  };
}
