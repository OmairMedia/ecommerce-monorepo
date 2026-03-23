import type { ApiFetch } from "../client";
import type { ApiEnvelope, LoginResponse } from "../types";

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

    me() {
      return request<
        ApiEnvelope<{
          id: string;
          email: string;
          firstName: string;
          lastName: string;
          roles: string[];
        }>
      >("/auth/me");
    }
  };
}
