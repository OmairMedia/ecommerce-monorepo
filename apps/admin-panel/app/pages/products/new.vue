<script setup lang="ts">
import type { Category } from "@packages/api-sdk";

definePageMeta({
  middleware: "auth"
});

const api = useAdminApi();

const form = reactive({
  name: "",
  slug: "",
  description: "",
  sku: "",
  variantTitle: "Default Variant",
  price: 0,
  categoryIds: [] as string[]
});

const { data: categories } = await useAsyncData("admin-categories-for-product", async () => {
  const response = await api.catalog.adminListCategories();
  return response.data;
});

const categoryOptions = computed(() => (categories.value || []) as Category[]);

const submitting = ref(false);
const message = ref("");

async function submitProduct() {
  submitting.value = true;
  message.value = "";

  try {
    await api.catalog.adminCreateProduct({
      name: form.name,
      slug: form.slug,
      description: form.description,
      status: "draft",
      categoryIds: form.categoryIds,
      variants: [
        {
          sku: form.sku,
          title: form.variantTitle,
          price: Number(form.price)
        }
      ]
    });

    message.value = "Product created as draft.";
    form.name = "";
    form.slug = "";
    form.description = "";
    form.sku = "";
    form.variantTitle = "Default Variant";
    form.price = 0;
    form.categoryIds = [];
  } catch {
    message.value = "Could not create product. Please check your inputs.";
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <section>
    <h1>Create Product</h1>
    <form class="form" @submit.prevent="submitProduct">
      <label>
        Name
        <input v-model="form.name" required />
      </label>

      <label>
        Slug
        <input v-model="form.slug" required />
      </label>

      <label>
        Description
        <textarea v-model="form.description" rows="3" />
      </label>

      <fieldset>
        <legend>Categories</legend>
        <p v-if="!categoryOptions.length" class="hint">
          No categories yet. Create categories in the Categories section first.
        </p>
        <label v-for="category in categoryOptions" :key="category.id" class="checkbox-row">
          <input v-model="form.categoryIds" type="checkbox" :value="category.id" />
          <span>{{ category.name }}</span>
        </label>
      </fieldset>

      <label>
        Variant SKU
        <input v-model="form.sku" required />
      </label>

      <label>
        Variant Title
        <input v-model="form.variantTitle" required />
      </label>

      <label>
        Price
        <input v-model.number="form.price" type="number" min="0" step="0.01" required />
      </label>

      <button type="submit" :disabled="submitting">
        {{ submitting ? "Creating..." : "Create Draft" }}
      </button>
      <p v-if="message">{{ message }}</p>
    </form>
  </section>
</template>

<style scoped>
.form {
  background: #ffffff;
  border: 1px solid #dde3f0;
  border-radius: 12px;
  padding: 16px;
  max-width: 540px;
  display: grid;
  gap: 12px;
}

label {
  display: grid;
  gap: 6px;
}

fieldset {
  border: 1px solid #cfd7e6;
  border-radius: 8px;
  padding: 10px;
  display: grid;
  gap: 8px;
}

legend {
  padding: 0 4px;
  font-weight: 600;
}

.checkbox-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.hint {
  margin: 0;
  color: #5f6473;
}

input,
textarea {
  border: 1px solid #cfd7e6;
  border-radius: 8px;
  padding: 8px;
}

button {
  border: 0;
  border-radius: 8px;
  background: #10141f;
  color: #ffffff;
  padding: 10px;
  cursor: pointer;
}
</style>
