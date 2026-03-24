import type { ApiFetch } from "../client";
import type { ApiEnvelope, CartPayload } from "../types";

function withCartHeaders(cartToken?: string) {
  return cartToken
    ? {
        headers: {
          "x-cart-token": cartToken
        }
      }
    : {};
}

export function createCartApi(request: ApiFetch) {
  return {
    createSession(cartToken?: string) {
      return request<ApiEnvelope<CartPayload>>("/cart/session", {
        method: "POST",
        body: {
          cartToken
        },
        ...withCartHeaders(cartToken)
      });
    },

    getCart(cartToken: string) {
      return request<ApiEnvelope<CartPayload>>("/cart", {
        query: {
          cartToken
        },
        ...withCartHeaders(cartToken)
      });
    },

    addItem(input: { cartToken?: string; variantId: string; quantity: number }) {
      return request<ApiEnvelope<CartPayload>>("/cart/items", {
        method: "POST",
        body: input,
        ...withCartHeaders(input.cartToken)
      });
    },

    updateItem(input: { cartToken: string; itemId: string; quantity: number }) {
      return request<ApiEnvelope<CartPayload>>(`/cart/items/${input.itemId}`, {
        method: "PUT",
        body: {
          cartToken: input.cartToken,
          quantity: input.quantity
        },
        ...withCartHeaders(input.cartToken)
      });
    },

    removeItem(input: { cartToken: string; itemId: string }) {
      return request<ApiEnvelope<CartPayload>>(`/cart/items/${input.itemId}`, {
        method: "DELETE",
        body: {
          cartToken: input.cartToken
        },
        ...withCartHeaders(input.cartToken)
      });
    }
  };
}
