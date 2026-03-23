<script setup lang="ts">
definePageMeta({
  middleware: "auth"
});

type Product = {
  id: string;
  name: string;
  slug: string;
  status: "draft" | "published";
};

const api = useAdminApi();

const { data, pending, refresh } = await useAsyncData("admin-products", async () => {
  const response = await api.catalog.listProducts({ status: "draft" });
  const published = await api.catalog.listProducts({ status: "published" });

  return [...response.data, ...published.data];
});

async function publishProduct(id: string) {
  await api.catalog.adminPublishProduct(id);
  await refresh();
}
</script>

<template>
  <section>
    <h1>Products</h1>
    <p v-if="pending">Loading products...</p>

    <table v-else class="table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Slug</th>
          <th>Status</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="product in data || []" :key="product.id">
          <td>{{ product.name }}</td>
          <td>{{ product.slug }}</td>
          <td>{{ product.status }}</td>
          <td>
            <button v-if="product.status === 'draft'" @click="publishProduct(product.id)">
              Publish
            </button>
            <span v-else>Published</span>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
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

button {
  border: 0;
  border-radius: 6px;
  background: #10141f;
  color: #ffffff;
  padding: 6px 10px;
  cursor: pointer;
}
</style>
