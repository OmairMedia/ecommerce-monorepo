<script setup lang="ts">
import type { Order } from "@packages/api-sdk";

definePageMeta({
  middleware: "auth"
});

const route = useRoute();
const api = useAdminApi();

const orderId = computed(() => String(route.params.id));

const { data, pending, error } = await useAsyncData(
  () => `admin-order-${orderId.value}`,
  async () => {
    const response = await api.orders.adminGetById(orderId.value);
    return response.data;
  }
);
</script>

<template>
  <section>
    <p><NuxtLink to="/orders">Back to orders</NuxtLink></p>
    <p v-if="pending">Loading order...</p>
    <p v-else-if="error">Order not found.</p>

    <article v-else-if="data" class="card">
      <h1>{{ (data as Order).orderNumber }}</h1>
      <p>Status: {{ (data as Order).status }}</p>
      <p>Payment: {{ (data as Order).paymentStatus }}</p>
      <p>Fulfillment: {{ (data as Order).fulfillmentStatus }}</p>
      <p>Total: ${{ (data as Order).grandTotal }}</p>

      <h2>Items</h2>
      <ul>
        <li v-for="item in (data as Order).items" :key="item.id">
          {{ item.productName }} ({{ item.sku }}) x{{ item.quantity }} - ${{ item.lineTotal }}
        </li>
      </ul>
    </article>
  </section>
</template>

<style scoped>
.card {
  background: #ffffff;
  border: 1px solid #e4e8f0;
  border-radius: 12px;
  padding: 16px;
}
</style>
