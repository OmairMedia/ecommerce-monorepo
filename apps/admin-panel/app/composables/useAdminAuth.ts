export function useAdminAuth() {
  const api = useAdminApi();
  const token = useCookie<string | null>("admin_access_token", {
    sameSite: "lax"
  });

  async function login(email: string, password: string) {
    const response = await api.auth.login(email, password);

    token.value = response.data.accessToken;
    return response.data.user;
  }

  function logout() {
    token.value = null;
  }

  function getAccessToken() {
    return token.value;
  }

  return {
    login,
    logout,
    getAccessToken
  };
}
