import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApiClient } from "./client";

const originalFetch = globalThis.fetch;

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "content-type": "application/json"
    }
  });
}

describe("createApiClient refresh flow", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("refreshes token and retries a failed request once", async () => {
    let accessToken = "expired-token";
    let refreshToken = "refresh-token";

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url.endsWith("/products")) {
        let authHeader: string | null | undefined;
        if (init?.headers instanceof Headers) {
          authHeader = init.headers.get("authorization");
        } else {
          authHeader = (init?.headers as Record<string, string> | undefined)?.authorization;
        }

        if (authHeader === "Bearer new-access-token") {
          return jsonResponse({ success: true, data: [{ id: "p1" }] });
        }

        return jsonResponse({ success: false }, 401);
      }

      if (url.endsWith("/auth/refresh")) {
        return jsonResponse({
          success: true,
          data: {
            accessToken: "new-access-token",
            refreshToken: "new-refresh-token"
          }
        });
      }

      return jsonResponse({ success: false }, 404);
    });

    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const client = createApiClient({
      baseURL: "http://api.local",
      getAccessToken: () => accessToken,
      getRefreshToken: () => refreshToken,
      onTokenUpdate: (tokens) => {
        accessToken = tokens.accessToken;
        refreshToken = tokens.refreshToken;
      }
    });

    const response = await client.catalog.listProducts();

    expect(response.success).toBe(true);
    expect(response.data).toEqual([{ id: "p1" }]);
    expect(accessToken).toBe("new-access-token");
    expect(refreshToken).toBe("new-refresh-token");
  });

  it("calls onAuthFailure when refresh fails", async () => {
    let authFailed = false;

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);

      if (url.endsWith("/products")) {
        return jsonResponse({ success: false }, 401);
      }

      if (url.endsWith("/auth/refresh")) {
        return jsonResponse({ success: false }, 401);
      }

      return jsonResponse({ success: false }, 404);
    });

    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const client = createApiClient({
      baseURL: "http://api.local",
      getAccessToken: () => "expired-token",
      getRefreshToken: () => "bad-refresh-token",
      onAuthFailure: () => {
        authFailed = true;
      }
    });

    await expect(client.catalog.listProducts()).rejects.toBeTruthy();
    expect(authFailed).toBe(true);
  });
});
