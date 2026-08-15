const accessTokenKey = 'accessToken';

export function storeAccessToken(accessToken: string, rememberMe: boolean): void {
  localStorage.removeItem(accessTokenKey);
  sessionStorage.removeItem(accessTokenKey);
  (rememberMe ? localStorage : sessionStorage).setItem(accessTokenKey, accessToken);
}

export function clearAccessToken(): void {
  localStorage.removeItem(accessTokenKey);
  sessionStorage.removeItem(accessTokenKey);
}
