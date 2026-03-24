import type { AddressInput } from "@packages/api-sdk";

export function useCheckout() {
  const api = useApi();
  const checkoutSessionId = useState<string | null>("checkout-session-id", () => null);
  const paymentIntentId = useState<string | null>("payment-intent-id", () => null);

  async function createSession(input: {
    cartToken: string;
    email: string;
    shippingAddress: AddressInput;
    billingAddress?: AddressInput;
  }) {
    const response = await api.checkout.createSession(input);
    checkoutSessionId.value = response.data.id;
    return response.data;
  }

  async function placeOrder(cartToken: string) {
    if (!checkoutSessionId.value) {
      throw new Error("Checkout session is not initialized");
    }

    const response = await api.checkout.placeOrder({
      sessionId: checkoutSessionId.value,
      cartToken
    });

    return response.data;
  }

  async function createPaymentIntent(cartToken: string) {
    if (!checkoutSessionId.value) {
      throw new Error("Checkout session is not initialized");
    }

    const response = await api.payments.createIntent({
      checkoutSessionId: checkoutSessionId.value,
      cartToken
    });

    paymentIntentId.value = response.data.id;
    return response.data;
  }

  async function confirmPaymentIntent(cartToken: string) {
    if (!paymentIntentId.value) {
      throw new Error("Payment intent is not initialized");
    }

    const response = await api.payments.confirmIntent({
      paymentIntentId: paymentIntentId.value,
      cartToken
    });

    return response.data;
  }

  async function cancelSession(cartToken: string) {
    if (!checkoutSessionId.value) {
      return;
    }

    await api.checkout.cancelSession({
      sessionId: checkoutSessionId.value,
      cartToken
    });

    checkoutSessionId.value = null;
    paymentIntentId.value = null;
  }

  return {
    checkoutSessionId,
    paymentIntentId,
    createSession,
    placeOrder,
    createPaymentIntent,
    confirmPaymentIntent,
    cancelSession
  };
}
