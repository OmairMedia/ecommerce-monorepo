<script setup lang="ts">
const { cartState, ensureCart, updateItem, removeItem } = useCart();

await ensureCart();

async function increment(itemId: string, quantity: number) {
  await updateItem(itemId, quantity + 1);
}

async function decrement(itemId: string, quantity: number) {
  if (quantity <= 1) {
    await removeItem(itemId);
    return;
  }

  await updateItem(itemId, quantity - 1);
}
</script>

<template>
  <section>
    <h1>Your Cart</h1>

    <p v-if="!(cartState?.cart.items || []).length">Your cart is empty.</p>

    <div v-else class="cart-grid">
      <ul class="items">
        <li v-for="item in cartState?.cart.items || []" :key="item.id" class="item-row">
          <div>
            <p class="title">{{ item.variant.product.name }}</p>
            <p class="meta">{{ item.variant.title }} ({{ item.variant.sku }})</p>
            <p class="meta">Unit: ${{ item.unitPrice }}</p>
          </div>
          <div class="qty">
            <button @click="decrement(item.id, item.quantity)">-</button>
            <span>{{ item.quantity }}</span>
            <button @click="increment(item.id, item.quantity)">+</button>
          </div>
        </li>
      </ul>

      <aside class="summary">
        <p>Subtotal: ${{ cartState?.totals.subtotal || 0 }}</p>
        <p>Total: ${{ cartState?.totals.grandTotal || 0 }}</p>
        <NuxtLink class="checkout-link" to="/checkout">Proceed to Checkout</NuxtLink>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.cart-grid {
  display: grid;
  grid-template-columns: 1fr 280px;
  gap: 16px;
}

.items {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 10px;
}

.item-row {
  background: #fff;
  border: 1px solid #e4e8f0;
  border-radius: 10px;
  padding: 12px;
  display: flex;
  justify-content: space-between;
}

.title {
  margin: 0 0 4px;
  font-weight: 700;
}

.meta {
  margin: 0;
  color: #5f6473;
}

.qty {
  display: flex;
  align-items: center;
  gap: 8px;
}

.qty button {
  border: 0;
  border-radius: 6px;
  background: #202431;
  color: #fff;
  width: 26px;
  height: 26px;
}

.summary {
  background: #fff;
  border: 1px solid #e4e8f0;
  border-radius: 10px;
  padding: 12px;
  height: fit-content;
}

.checkout-link {
  display: inline-block;
  margin-top: 8px;
  text-decoration: none;
  background: #202431;
  color: #fff;
  padding: 8px 12px;
  border-radius: 8px;
}

@media (max-width: 900px) {
  .cart-grid {
    grid-template-columns: 1fr;
  }
}
</style>
