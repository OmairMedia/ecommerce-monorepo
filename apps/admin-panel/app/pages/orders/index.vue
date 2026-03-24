<script setup lang="ts">
import type { Order } from "@packages/api-sdk";

definePageMeta({
  middleware: "auth"
});

const api = useAdminApi();

const { data, pending, refresh } = await useAsyncData("admin-orders", async () => {
  const response = await api.orders.adminList();
  return response.data;
});

const updatingId = ref<string | null>(null);

async function updateStatus(orderId: string, status: Order["status"]) {
  updatingId.value = orderId;
  try {
    await api.orders.adminUpdateStatus(orderId, status);
    await refresh();
  } finally {
    updatingId.value = null;
  }
}

async function updateShipmentStatus(orderId: string, shipmentStatus: "pending" | "delivered") {
  updatingId.value = orderId;
  try {
    await api.orders.adminUpdateShipmentStatus(orderId, shipmentStatus);
    await refresh();
  } finally {
    updatingId.value = null;
  }
}
</script>

<template>
  <section>
    <h1>Orders</h1>

    <p v-if="pending">Loading orders...</p>

    <table v-else class="table">
      <thead>
        <tr>
          <th>Order #</th>
          <th>Status</th>
          <th>Shipping</th>
          <th>Shipment</th>
          <th>Total</th>
          <th>Created</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="order in (data || []) as Order[]" :key="order.id">
          <td>
            <NuxtLink :to="`/orders/${order.id}`">{{ order.orderNumber }}</NuxtLink>
          </td>
          <td>{{ order.status }}</td>
          <td>{{ order.shippingMethod }}</td>
          <td>{{ order.fulfillmentStatus === "fulfilled" ? "delivered" : "pending" }}</td>
          <td>${{ order.grandTotal }}</td>
          <td>{{ new Date(order.createdAt).toLocaleString() }}</td>
          <td class="actions">
            <button :disabled="updatingId === order.id" @click="updateStatus(order.id, 'paid')">
              Mark Paid
            </button>
            <button :disabled="updatingId === order.id" @click="updateStatus(order.id, 'fulfilled')">
              Mark Fulfilled
            </button>
            <button :disabled="updatingId === order.id" @click="updateShipmentStatus(order.id, 'delivered')">
              Mark Delivered
            </button>
            <button :disabled="updatingId === order.id" class="danger" @click="updateStatus(order.id, 'cancelled')">
              Cancel
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
.table {
  width: 100%;
  border-collapse: collapse;
  background: #ffffff;
}

th,
td {
  border: 1px solid #dde3f0;
  padding: 10px;
  text-align: left;
}

.actions {
  display: flex;
  gap: 8px;
}

button {
  border: 0;
  border-radius: 6px;
  background: #10141f;
  color: #ffffff;
  padding: 6px 10px;
  cursor: pointer;
}

.danger {
  background: #8b1f1f;
}
</style>
