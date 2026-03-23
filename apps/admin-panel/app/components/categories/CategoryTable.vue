<script setup lang="ts">
import type { Category } from "@packages/api-sdk";

defineProps<{
  categories: Category[];
  loading?: boolean;
}>();

const emit = defineEmits<{
  edit: [category: Category];
  remove: [id: string];
}>();
</script>

<template>
  <div class="table-wrap">
    <p v-if="loading">Loading categories...</p>

    <table v-else class="table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Slug</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="category in categories" :key="category.id">
          <td>{{ category.name }}</td>
          <td>{{ category.slug }}</td>
          <td class="actions">
            <button @click="emit('edit', category)">Edit</button>
            <button class="danger" @click="emit('remove', category.id)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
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
