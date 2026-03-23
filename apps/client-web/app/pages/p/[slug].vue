<script setup lang="ts">
const route = useRoute();
const slug = computed(() => String(route.params.slug));

const { getBySlug } = useProducts();

const { data, pending, error } = await useAsyncData(
  () => `product-${slug.value}`,
  async () => {
    const response = await getBySlug(slug.value);
    return response.data;
  }
);
</script>

<template>
  <section>
    <p><NuxtLink to="/">Back to products</NuxtLink></p>
    <p v-if="pending">Loading product...</p>
    <p v-else-if="error">Product not found or unavailable.</p>

    <article v-else-if="data" class="card">
      <h1>{{ data.name }}</h1>
      <p>{{ data.description }}</p>
      <h2>Variants</h2>
      <ul>
        <li v-for="variant in data.variants" :key="variant.id">
          {{ variant.title }} ({{ variant.sku }}) - ${{ variant.price }}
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

h1 {
  margin-top: 0;
}
</style>
