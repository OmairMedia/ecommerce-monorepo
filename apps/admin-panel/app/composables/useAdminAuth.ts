export function useAdminAuth() {
  const api = useAdminApi();
  const accessToken = useCookie<string | null>("admin_access_token", {
    sameSite: "lax"
  });
  const refreshToken = useCookie<string | null>("admin_refresh_token", {
    sameSite: "lax"
  });

  async function login(email: string, password: string) {
    const response = await api.auth.login(email, password);

    accessToken.value = response.data.accessToken;
    refreshToken.value = response.data.refreshToken;
    return response.data.user;
  }

  function logout() {
    accessToken.value = null;
    refreshToken.value = null;
  }

  function getAccessToken() {
    return accessToken.value;
  }

  function getRefreshToken() {
    return refreshToken.value;
  }

  return {
    login,
    logout,
    getAccessToken,
    getRefreshToken
  };
}
