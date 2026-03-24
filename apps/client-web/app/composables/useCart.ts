import type { CartPayload } from "@packages/api-sdk";

export function useCart() {
  const api = useApi();
  const cartToken = useCookie<string | null>("cart_token", { sameSite: "lax" });
  const cartState = useState<CartPayload | null>("cart-payload", () => null);
  const loading = useState<boolean>("cart-loading", () => false);

  async function ensureCart() {
    loading.value = true;
    try {
      if (!cartToken.value) {
        const response = await api.cart.createSession();
        cartToken.value = response.data.cartToken;
        cartState.value = response.data;
        return response.data;
      }

      try {
        const response = await api.cart.getCart(cartToken.value);
        cartState.value = response.data;
        return response.data;
      } catch {
        const response = await api.cart.createSession(cartToken.value);
        cartToken.value = response.data.cartToken;
        cartState.value = response.data;
        return response.data;
      }
    } finally {
      loading.value = false;
    }
  }

  async function addItem(variantId: string, quantity = 1) {
    const current = await ensureCart();
    const response = await api.cart.addItem({
      cartToken: current.cartToken,
      variantId,
      quantity
    });
    cartToken.value = response.data.cartToken;
    cartState.value = response.data;
    return response.data;
  }

  async function updateItem(itemId: string, quantity: number) {
    const current = await ensureCart();
    const response = await api.cart.updateItem({
      cartToken: current.cartToken,
      itemId,
      quantity
    });
    cartState.value = response.data;
    return response.data;
  }

  async function removeItem(itemId: string) {
    const current = await ensureCart();
    const response = await api.cart.removeItem({
      cartToken: current.cartToken,
      itemId
    });
    cartState.value = response.data;
    return response.data;
  }

  const itemCount = computed(() => {
    return (cartState.value?.cart.items || []).reduce((sum, item) => sum + item.quantity, 0);
  });

  return {
    cartToken,
    cartState,
    loading,
    itemCount,
    ensureCart,
    addItem,
    updateItem,
    removeItem
  };
}
