/**
 * Único lugar que lee/escribe los tokens JWT en el navegador.
 *
 * Cuando la sesión termina (logout manual o refresh fallido) se emite el evento
 * `SESSION_EXPIRED_EVENT` para que el AuthContext actualice la UI.
 */
const ACCESS_KEY = "access";
const REFRESH_KEY = "refresh";

export const SESSION_EXPIRED_EVENT = "auth:session-expired";

export const getAccessToken = () => localStorage.getItem(ACCESS_KEY);
export const getRefreshToken = () => localStorage.getItem(REFRESH_KEY);

export const setTokens = (access: string, refresh?: string | null) => {
  localStorage.setItem(ACCESS_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
};

export const clearTokens = () => {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
};

export const notifySessionExpired = () => {
  clearTokens();
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
};
