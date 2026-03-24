<script setup lang="ts">
import type { Order, ShipmentEvent } from "@packages/api-sdk";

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

const creatingShipmentEvent = ref(false);
const shipmentEventForm = reactive({
  type: "packed" as ShipmentEvent["type"],
  note: ""
});

async function addShipmentEvent() {
  if (!data.value) {
    return;
  }

  creatingShipmentEvent.value = true;

  try {
    await api.orders.adminCreateShipmentEvent({
      id: orderId.value,
      type: shipmentEventForm.type,
      note: shipmentEventForm.note || undefined
    });

    shipmentEventForm.note = "";
    await refreshNuxtData(`admin-order-${orderId.value}`);
  } finally {
    creatingShipmentEvent.value = false;
  }
}
</script>

<template>
  <section>
    <p><NuxtLink to="/orders">Back to orders</NuxtLink></p>
    <p v-if="pending">Loading order...</p>
    <p v-else-if="error">Order not found.</p>

    <article v-else-if="data" class="card">
      <h1>{{ (data as Order).orderNumber }}</h1>
      <p>Status: {{ (data as Order).status }}</p>
      <p>Shipping method: {{ (data as Order).shippingMethod }}</p>
      <p>Payment: {{ (data as Order).paymentStatus }}</p>
      <p>Shipment: {{ (data as Order).fulfillmentStatus === "fulfilled" ? "delivered" : "pending" }}</p>
      <p>Total: ${{ (data as Order).grandTotal }}</p>

      <h2>Items</h2>
      <ul>
        <li v-for="item in (data as Order).items" :key="item.id">
          {{ item.productName }} ({{ item.sku }}) x{{ item.quantity }} - ${{ item.lineTotal }}
        </li>
      </ul>

      <h2>Shipment Timeline</h2>
      <p v-if="!((data as Order).shipmentEvents || []).length">No shipment events yet.</p>
      <ul v-else>
        <li v-for="event in (data as Order).shipmentEvents || []" :key="event.id">
          <strong>{{ event.type }}</strong> - {{ new Date(event.createdAt).toLocaleString() }}
          <span v-if="event.note"> - {{ event.note }}</span>
        </li>
      </ul>

      <form class="shipment-form" @submit.prevent="addShipmentEvent">
        <h3>Add Shipment Event</h3>
        <label>
          Event Type
          <select v-model="shipmentEventForm.type">
            <option value="packed">packed</option>
            <option value="out_for_delivery">out_for_delivery</option>
            <option value="delivered">delivered</option>
          </select>
        </label>
        <label>
          Note
          <input v-model="shipmentEventForm.note" placeholder="Optional note" />
        </label>
        <button type="submit" :disabled="creatingShipmentEvent">
          {{ creatingShipmentEvent ? "Saving..." : "Add Event" }}
        </button>
      </form>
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

.shipment-form {
  margin-top: 12px;
  display: grid;
  gap: 8px;
}

.shipment-form label {
  display: grid;
  gap: 4px;
}

.shipment-form select,
.shipment-form input {
  border: 1px solid #d2dae9;
  border-radius: 6px;
  padding: 8px;
}

.shipment-form button {
  border: 0;
  border-radius: 6px;
  background: #121728;
  color: #ffffff;
  padding: 8px 12px;
}
</style>
