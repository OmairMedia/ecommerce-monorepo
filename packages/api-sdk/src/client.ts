import { ofetch, type FetchOptions } from "ofetch";
import { createAuthApi } from "./modules/auth";
import { createCatalogApi } from "./modules/catalog";

export type ApiClientOptions = {
  baseURL: string;
  getAccessToken?: () => string | null | undefined;
};

export type ApiFetch = <T>(url: string, options?: FetchOptions<"json">) => Promise<T>;

export function createApiClient(options: ApiClientOptions) {
  const request = ofetch.create({
    baseURL: options.baseURL,
    async onRequest({ options: requestOptions }) {
      const token = options.getAccessToken?.();
      if (!token) {
        return;
      }

      requestOptions.headers = {
        ...requestOptions.headers,
        authorization: `Bearer ${token}`
      };
    }
  }) as ApiFetch;

  return {
    auth: createAuthApi(request),
    catalog: createCatalogApi(request)
  };
}
