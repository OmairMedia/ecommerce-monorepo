<script setup lang="ts">
import type { Category } from "@packages/api-sdk";

const props = defineProps<{
  initialValue?: Category | null;
  loading?: boolean;
}>();

const emit = defineEmits<{
  submit: [payload: { id?: string; name: string; slug: string }];
  cancel: [];
}>();

const form = reactive({
  id: "",
  name: "",
  slug: ""
});

watch(
  () => props.initialValue,
  (value) => {
    form.id = value?.id ?? "";
    form.name = value?.name ?? "";
    form.slug = value?.slug ?? "";
  },
  { immediate: true }
);

function onSubmit() {
  emit("submit", {
    id: form.id || undefined,
    name: form.name,
    slug: form.slug
  });
}
</script>

<template>
  <form class="form" @submit.prevent="onSubmit">
    <h2>{{ form.id ? "Edit Category" : "Create Category" }}</h2>
    <label>
      Name
      <input v-model="form.name" required />
    </label>

    <label>
      Slug
      <input v-model="form.slug" required />
    </label>

    <div class="actions">
      <button type="submit" :disabled="loading">
        {{ loading ? "Saving..." : form.id ? "Update Category" : "Create Category" }}
      </button>
      <button v-if="form.id" type="button" class="secondary" @click="emit('cancel')">Cancel</button>
    </div>
  </form>
</template>

<style scoped>
.form {
  background: #ffffff;
  border: 1px solid #dde3f0;
  border-radius: 12px;
  padding: 16px;
  display: grid;
  gap: 12px;
}

label {
  display: grid;
  gap: 6px;
}

input {
  border: 1px solid #cfd7e6;
  border-radius: 8px;
  padding: 8px;
}

.actions {
  display: flex;
  gap: 8px;
}

button {
  border: 0;
  border-radius: 8px;
  background: #10141f;
  color: #ffffff;
  padding: 9px 12px;
  cursor: pointer;
}

.secondary {
  background: #697083;
}
</style>
