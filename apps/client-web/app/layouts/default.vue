<script setup lang="ts">
const { itemCount, ensureCart } = useCart();

onMounted(() => {
  ensureCart();
});
</script>

<template>
  <div class="shell">
    <header class="header">
      <div class="header-inner">
        <NuxtLink to="/" class="brand">Client Web</NuxtLink>
        <nav class="nav">
          <NuxtLink to="/cart" class="cart-link">Cart ({{ itemCount }})</NuxtLink>
        </nav>
      </div>
    </header>
    <main class="main">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.shell {
  min-height: 100vh;
  background: #f7f8fb;
  color: #202431;
  font-family: "Segoe UI", "Helvetica Neue", sans-serif;
}

.header {
  padding: 16px 24px;
  border-bottom: 1px solid #e4e8f0;
  background: #ffffff;
}

.header-inner {
  max-width: 1080px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  font-weight: 700;
  text-decoration: none;
  color: #202431;
}

.nav {
  display: flex;
  gap: 14px;
}

.cart-link {
  color: #202431;
  text-decoration: none;
}

.main {
  max-width: 1080px;
  margin: 0 auto;
  padding: 24px;
}
</style>
