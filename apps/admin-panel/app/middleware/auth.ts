export default defineNuxtRouteMiddleware(() => {
  const token = useCookie<string | null>("admin_access_token");

  if (!token.value) {
    return navigateTo("/login");
  }
});
