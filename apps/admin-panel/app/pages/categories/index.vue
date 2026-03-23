<script setup lang="ts">
import type { Category } from "@packages/api-sdk";

definePageMeta({
  middleware: "auth"
});

const api = useAdminApi();
const editingCategory = ref<Category | null>(null);
const saving = ref(false);
const message = ref("");

const { data, pending, refresh } = await useAsyncData("admin-categories", async () => {
  const response = await api.catalog.adminListCategories();
  return response.data;
});

const categoryList = computed(() => (data.value || []) as Category[]);

async function saveCategory(payload: { id?: string; name: string; slug: string }) {
  saving.value = true;
  message.value = "";

  try {
    if (payload.id) {
      await api.catalog.adminUpdateCategory(payload.id, {
        name: payload.name,
        slug: payload.slug
      });
      message.value = "Category updated.";
    } else {
      await api.catalog.adminCreateCategory({
        name: payload.name,
        slug: payload.slug
      });
      message.value = "Category created.";
    }

    editingCategory.value = null;
    await refresh();
  } catch (error) {
    const err = error as { data?: { message?: string } };
    message.value = err.data?.message || "Could not save category.";
  } finally {
    saving.value = false;
  }
}

function startEdit(category: Category) {
  editingCategory.value = category;
}

function cancelEdit() {
  editingCategory.value = null;
}

async function removeCategory(id: string) {
  message.value = "";

  try {
    await api.catalog.adminDeleteCategory(id);
    message.value = "Category deleted.";
    if (editingCategory.value?.id === id) {
      editingCategory.value = null;
    }
    await refresh();
  } catch (error) {
    const err = error as { data?: { message?: string } };
    message.value = err.data?.message || "Could not delete category.";
  }
}
</script>

<template>
  <section>
    <h1>Categories</h1>
    <p class="message" v-if="message">{{ message }}</p>

    <div class="grid">
      <CategoryForm
        :initial-value="editingCategory"
        :loading="saving"
        @submit="saveCategory"
        @cancel="cancelEdit"
      />

      <CategoryTable
        :categories="categoryList"
        :loading="pending"
        @edit="startEdit"
        @remove="removeCategory"
      />
    </div>
  </section>
</template>

<style scoped>
.grid {
  display: grid;
  gap: 16px;
  grid-template-columns: minmax(260px, 320px) 1fr;
}

.message {
  color: #1e512f;
}

@media (max-width: 900px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
