<template>
  <div class="shell">
    <header class="header">
      <NuxtLink to="/products" class="brand">Admin Panel</NuxtLink>
      <nav class="nav">
        <NuxtLink to="/products">Products</NuxtLink>
        <NuxtLink to="/products/new">New Product</NuxtLink>
        <NuxtLink to="/categories">Categories</NuxtLink>
        <NuxtLink to="/orders">Orders</NuxtLink>
      </nav>
    </header>
    <main class="main">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.shell {
  min-height: 100vh;
  background: #f4f6fa;
  color: #202431;
  font-family: "Segoe UI", "Helvetica Neue", sans-serif;
}

.header {
  background: #10141f;
  color: #ffffff;
  padding: 14px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  color: #ffffff;
  text-decoration: none;
  font-weight: 700;
}

.nav {
  display: flex;
  gap: 16px;
}

.nav a {
  color: #dce2f2;
  text-decoration: none;
}

.main {
  max-width: 1080px;
  margin: 0 auto;
  padding: 24px;
}
</style>
