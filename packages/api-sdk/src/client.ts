import { ofetch, type FetchOptions } from "ofetch";
import { createAuthApi } from "./modules/auth";
import { createCartApi } from "./modules/cart";
import { createCatalogApi } from "./modules/catalog";
import { createCheckoutApi } from "./modules/checkout";
import { createOrderApi } from "./modules/orders";
import { createPaymentApi } from "./modules/payments";
import type { ApiEnvelope, RefreshResponse } from "./types";

export type ApiClientOptions = {
  baseURL: string;
  getAccessToken?: () => string | null | undefined;
  getRefreshToken?: () => string | null | undefined;
  onTokenUpdate?: (tokens: { accessToken: string; refreshToken: string }) => void;
  onAuthFailure?: () => void;
};

export type ApiFetch = <T>(url: string, options?: FetchOptions<"json">) => Promise<T>;

export function createApiClient(options: ApiClientOptions) {
  const baseRequest = ofetch.create({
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
  });

  let refreshPromise: Promise<{ accessToken: string; refreshToken: string } | null> | null = null;

  const refreshTokens = async () => {
    const refreshToken = options.getRefreshToken?.();
    if (!refreshToken) {
      return null;
    }

    if (!refreshPromise) {
      refreshPromise = (async () => {
        try {
          const response = await baseRequest<ApiEnvelope<RefreshResponse>>("/auth/refresh", {
            method: "POST",
            body: {
              refreshToken
            }
          });

          const tokens = {
            accessToken: response.data.accessToken,
            refreshToken: response.data.refreshToken
          };

          options.onTokenUpdate?.(tokens);
          return tokens;
        } catch {
          options.onAuthFailure?.();
          return null;
        } finally {
          refreshPromise = null;
        }
      })();
    }

    return refreshPromise;
  };

  const request: ApiFetch = async <T>(url: string, requestOptions?: FetchOptions<"json">) => {
    try {
      return await baseRequest<T>(url, requestOptions);
    } catch (error) {
      const err = error as {
        response?: { status?: number };
        status?: number;
        statusCode?: number;
        message?: string;
      };
      const statusFromMessage = err.message ? Number(/\b(\d{3})\b/.exec(err.message)?.[1]) : undefined;
      const statusCode = err.response?.status ?? err.status ?? err.statusCode ?? statusFromMessage;
      const retried = Boolean((requestOptions as { _retried?: boolean } | undefined)?._retried);

      if (statusCode !== 401 || retried || !options.getRefreshToken) {
        throw error;
      }

      const tokens = await refreshTokens();
      if (!tokens) {
        throw error;
      }

      return baseRequest<T>(url, {
        ...requestOptions,
        headers: {
          ...requestOptions?.headers,
          authorization: `Bearer ${tokens.accessToken}`
        },
        _retried: true
      } as FetchOptions<"json">);
    }
  };

  return {
    auth: createAuthApi(request),
    catalog: createCatalogApi(request),
    cart: createCartApi(request),
    checkout: createCheckoutApi(request),
    payments: createPaymentApi(request),
    orders: createOrderApi(request)
  };
}
