<script setup lang="ts">
import type { Category } from "@packages/api-sdk";

const props = defineProps<{
  categories: Category[];
  activeCategory: string;
}>();

const emit = defineEmits<{
  change: [slug: string];
}>();

function setCategory(slug: string) {
  emit("change", slug);
}
</script>

<template>
  <div class="filter-wrap">
    <button
      class="chip"
      :class="{ active: props.activeCategory === '' }"
      @click="setCategory('')"
    >
      All
    </button>

    <button
      v-for="category in props.categories"
      :key="category.id"
      class="chip"
      :class="{ active: props.activeCategory === category.slug }"
      @click="setCategory(category.slug)"
    >
      {{ category.name }}
    </button>
  </div>
</template>

<style scoped>
.filter-wrap {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.chip {
  border: 1px solid #d1d7e4;
  border-radius: 999px;
  background: #ffffff;
  padding: 6px 12px;
  font-size: 0.9rem;
  cursor: pointer;
}

.chip.active {
  border-color: #202431;
  background: #202431;
  color: #ffffff;
}
</style>
