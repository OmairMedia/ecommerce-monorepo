<template>
  <div class="shell">
    <header class="header">
      <NuxtLink to="/" class="brand">Client Web</NuxtLink>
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

.brand {
  font-weight: 700;
  text-decoration: none;
  color: #202431;
}

.main {
  max-width: 1080px;
  margin: 0 auto;
  padding: 24px;
}
</style>
