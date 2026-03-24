import { createApiClient } from "@packages/api-sdk";

export function useAdminApi() {
  const config = useRuntimeConfig();
  const accessToken = useCookie<string | null>("admin_access_token", { sameSite: "lax" });
  const refreshToken = useCookie<string | null>("admin_refresh_token", { sameSite: "lax" });

  return createApiClient({
    baseURL: config.public.apiBase,
    getAccessToken: () => accessToken.value,
    getRefreshToken: () => refreshToken.value,
    onTokenUpdate: (tokens) => {
      accessToken.value = tokens.accessToken;
      refreshToken.value = tokens.refreshToken;
    },
    onAuthFailure: () => {
      accessToken.value = null;
      refreshToken.value = null;
    }
  });
}
