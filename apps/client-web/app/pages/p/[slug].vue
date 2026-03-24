<script setup lang="ts">
const route = useRoute();
const slug = computed(() => String(route.params.slug));

const { getBySlug } = useProducts();
const { addItem } = useCart();

const notice = ref("");

const { data, pending, error } = await useAsyncData(
  () => `product-${slug.value}`,
  async () => {
    const response = await getBySlug(slug.value);
    return response.data;
  }
);

async function addVariantToCart(variantId: string) {
  await addItem(variantId, 1);
  notice.value = "Added to cart";
}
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
          <div class="variant-row">
            <span>{{ variant.title }} ({{ variant.sku }}) - ${{ variant.price }}</span>
            <button @click="addVariantToCart(variant.id)">Add to Cart</button>
          </div>
        </li>
      </ul>
      <p v-if="notice" class="notice">{{ notice }}</p>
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

.variant-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 8px 0;
}

button {
  border: 0;
  border-radius: 8px;
  background: #202431;
  color: #ffffff;
  padding: 6px 10px;
  cursor: pointer;
}

.notice {
  color: #175330;
}
</style>
