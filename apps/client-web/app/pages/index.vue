<script setup lang="ts">
import type { Category } from "@packages/api-sdk";

const route = useRoute();
const router = useRouter();

const { list } = useProducts();
const { listCategories } = useProducts();

const activeCategory = computed(() => {
  const value = route.query.category;
  return typeof value === "string" ? value : "";
});

const { data, pending, error } = await useAsyncData(
  () => `products-${activeCategory.value || "all"}`,
  async () => {
    const response = await list(
      activeCategory.value ? { category: activeCategory.value } : undefined
    );
    return response.data;
  },
  {
    watch: [activeCategory]
  }
);

const { data: categories } = await useAsyncData("categories", async () => {
  const response = await listCategories();
  return response.data;
});

const categoryList = computed(() => (categories.value || []) as Category[]);

function onCategoryChange(slug: string) {
  router.push({
    query: slug ? { category: slug } : {}
  });
}
</script>

<template>
  <section>
    <h1>Products</h1>
    <p class="subtitle">Phase 1 storefront list powered by backend catalog API.</p>

    <CategoryFilter
      :categories="categoryList"
      :active-category="activeCategory"
      @change="onCategoryChange"
    />

    <p v-if="pending">Loading products...</p>
    <p v-else-if="error">Could not load products.</p>
    <p v-else-if="(data || []).length === 0">No products found for this category.</p>

    <ProductGrid v-else :products="data || []" />
  </section>
</template>

<style scoped>
h1 {
  margin: 0;
}

.subtitle {
  margin: 8px 0 20px;
  color: #5f6473;
}
</style>
