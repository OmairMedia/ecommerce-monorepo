<script setup lang="ts">
import type { Product } from "@packages/api-sdk";

defineProps<{
  products: Product[];
}>();
</script>

<template>
  <ul class="grid">
    <li v-for="product in products" :key="product.id" class="card">
      <h2>{{ product.name }}</h2>
      <p>{{ product.description }}</p>
      <p class="price">From ${{ product.variants[0]?.price || "0.00" }}</p>
      <NuxtLink :to="`/p/${product.slug}`">View product</NuxtLink>
    </li>
  </ul>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.card {
  background: #ffffff;
  border: 1px solid #e4e8f0;
  border-radius: 12px;
  padding: 16px;
}

.card h2 {
  font-size: 1rem;
  margin: 0 0 8px;
}

.card p {
  margin: 0 0 8px;
}

.price {
  font-weight: 700;
}
</style>
