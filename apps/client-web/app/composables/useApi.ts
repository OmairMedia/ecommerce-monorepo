import { createApiClient } from "@packages/api-sdk";

export function useApi() {
  const config = useRuntimeConfig();

  return createApiClient({
    baseURL: config.public.apiBase
  });
}
