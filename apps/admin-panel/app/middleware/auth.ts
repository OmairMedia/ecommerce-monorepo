export default defineNuxtRouteMiddleware(() => {
  const accessToken = useCookie<string | null>("admin_access_token");
  const refreshToken = useCookie<string | null>("admin_refresh_token");

  if (!accessToken.value && !refreshToken.value) {
    return navigateTo("/login");
  }
});
