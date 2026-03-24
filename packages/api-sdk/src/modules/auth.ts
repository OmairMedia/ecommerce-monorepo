import type { ApiFetch } from "../client";
import type { ApiEnvelope, LoginResponse, RefreshResponse } from "../types";

export function createAuthApi(request: ApiFetch) {
  return {
    login(email: string, password: string) {
      return request<ApiEnvelope<LoginResponse>>("/auth/login", {
        method: "POST",
        body: {
          email,
          password
        }
      });
    },

    refresh(refreshToken: string) {
      return request<ApiEnvelope<RefreshResponse>>("/auth/refresh", {
        method: "POST",
        body: {
          refreshToken
        }
      });
    },

    me() {
      return request<
        ApiEnvelope<{
          id: string;
          email: string;
          firstName: string;
          lastName: string;
          roles: string[];
          permissions: string[];
        }>
      >("/auth/me");
    }
  };
}
