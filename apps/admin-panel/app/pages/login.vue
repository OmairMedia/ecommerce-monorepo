<script setup lang="ts">
const { login } = useAdminAuth();

const form = reactive({
  email: "",
  password: ""
});

const loading = ref(false);
const errorMessage = ref("");

async function onSubmit() {
  loading.value = true;
  errorMessage.value = "";

  try {
    await login(form.email, form.password);
    await navigateTo("/products");
  } catch {
    errorMessage.value = "Login failed. Check credentials and try again.";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <section class="login-shell">
    <form class="card" @submit.prevent="onSubmit">
      <h1>Admin Login</h1>
      <label>
        Email
        <input v-model="form.email" type="email" required />
      </label>
      <label>
        Password
        <input v-model="form.password" type="password" required />
      </label>
      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
      <button type="submit" :disabled="loading">
        {{ loading ? "Signing in..." : "Sign In" }}
      </button>
    </form>
  </section>
</template>

<style scoped>
.login-shell {
  display: grid;
  place-items: center;
  min-height: 70vh;
}

.card {
  width: 100%;
  max-width: 360px;
  background: #ffffff;
  border: 1px solid #d9dfef;
  border-radius: 12px;
  padding: 20px;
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

button {
  background: #10141f;
  color: #ffffff;
  border: 0;
  border-radius: 8px;
  padding: 10px;
  cursor: pointer;
}

.error {
  margin: 0;
  color: #b23030;
}
</style>
