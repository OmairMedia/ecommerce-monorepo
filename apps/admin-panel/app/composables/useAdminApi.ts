import { createApiClient } from "@packages/api-sdk";

export function useAdminApi() {
  const config = useRuntimeConfig();
  const token = useCookie<string | null>("admin_access_token");

  return createApiClient({
    baseURL: config.public.apiBase,
    getAccessToken: () => token.value
  });
}
