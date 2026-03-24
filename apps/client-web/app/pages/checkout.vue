<script setup lang="ts">
const { cartToken, cartState, ensureCart } = useCart();
const { createSession, placeOrder, createPaymentIntent, confirmPaymentIntent, cancelSession } =
  useCheckout();

await ensureCart();

const form = reactive({
  email: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: ""
});

const placing = ref(false);
const orderNumber = ref("");
const message = ref("");
const paymentStatus = ref<"idle" | "intent_created" | "confirmed">("idle");

async function submitCheckout() {
  if (!cartToken.value) {
    message.value = "Missing cart token. Please return to cart.";
    return;
  }

  placing.value = true;
  message.value = "";

  try {
    await createSession({
      cartToken: cartToken.value,
      email: form.email,
      shippingAddress: {
        line1: form.line1,
        line2: form.line2 || undefined,
        city: form.city,
        state: form.state,
        postalCode: form.postalCode,
        country: form.country
      }
    });

    await createPaymentIntent(cartToken.value);
    paymentStatus.value = "intent_created";

    await confirmPaymentIntent(cartToken.value);
    paymentStatus.value = "confirmed";

    const order = await placeOrder(cartToken.value);
    orderNumber.value = order.orderNumber;
    message.value = "Order placed successfully.";
  } catch {
    message.value = "Checkout failed. Please verify your details and try again.";
  } finally {
    placing.value = false;
  }
}

async function onCancelCheckout() {
  if (!cartToken.value) {
    return;
  }

  await cancelSession(cartToken.value);
  paymentStatus.value = "idle";
  message.value = "Checkout session cancelled and reserved stock released.";
}
</script>

<template>
  <section>
    <h1>Checkout</h1>

    <p v-if="!(cartState?.cart.items || []).length">Your cart is empty. Add products before checkout.</p>

    <div v-else class="checkout-grid">
      <form class="card" @submit.prevent="submitCheckout">
        <h2>Shipping Details</h2>
        <label>
          Email
          <input v-model="form.email" type="email" required />
        </label>
        <label>
          Address Line 1
          <input v-model="form.line1" required />
        </label>
        <label>
          Address Line 2
          <input v-model="form.line2" />
        </label>
        <label>
          City
          <input v-model="form.city" required />
        </label>
        <label>
          State
          <input v-model="form.state" required />
        </label>
        <label>
          Postal Code
          <input v-model="form.postalCode" required />
        </label>
        <label>
          Country
          <input v-model="form.country" required />
        </label>
        <button type="submit" :disabled="placing">
          {{ placing ? "Processing Payment..." : "Pay and Place Order" }}
        </button>
        <button type="button" class="secondary" @click="onCancelCheckout">Cancel Checkout</button>
      </form>

      <aside class="card">
        <h2>Order Summary</h2>
        <p>Items: {{ cartState?.cart.items.length || 0 }}</p>
        <p>Subtotal: ${{ cartState?.totals.subtotal || 0 }}</p>
        <p>Total: ${{ cartState?.totals.grandTotal || 0 }}</p>
        <p>Payment: {{ paymentStatus }}</p>
        <p v-if="message">{{ message }}</p>
        <p v-if="orderNumber" class="success">Order Number: {{ orderNumber }}</p>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.checkout-grid {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 16px;
}

.card {
  background: #fff;
  border: 1px solid #e4e8f0;
  border-radius: 10px;
  padding: 14px;
  display: grid;
  gap: 10px;
}

label {
  display: grid;
  gap: 5px;
}

input {
  border: 1px solid #cfd7e6;
  border-radius: 8px;
  padding: 8px;
}

button {
  border: 0;
  border-radius: 8px;
  background: #202431;
  color: #fff;
  padding: 10px;
}

.secondary {
  background: #6b7285;
}

.success {
  color: #175330;
  font-weight: 700;
}

@media (max-width: 900px) {
  .checkout-grid {
    grid-template-columns: 1fr;
  }
}
</style>
