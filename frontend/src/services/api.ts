import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import {
  getAccessToken,
  getRefreshToken,
  notifySessionExpired,
  setTokens,
} from "./tokenStorage";

const isProduction = import.meta.env.PROD;
const devUrl = "http://localhost:8000/api/";
const prodUrl = "https://greencore-api-83ow.onrender.com/api/";

const baseURL = import.meta.env.VITE_API_URL || (isProduction ? prodUrl : devUrl);

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// --- Renovación automática del access token ---------------------------------
// El access token dura 60 min. Cuando una petición recibe 401, se pide uno nuevo
// con el refresh token y se reintenta la petición original una sola vez.
// Si varias peticiones fallan a la vez, comparten la misma renovación.

let refreshEnCurso: Promise<string> | null = null;

const renovarAccessToken = async (): Promise<string> => {
  const refresh = getRefreshToken();
  if (!refresh) throw new Error("Sin refresh token");

  // Se usa axios "puro" para que esta llamada no pase por los interceptores.
  const { data } = await axios.post<{ access: string; refresh?: string }>(
    `${baseURL}token/refresh/`,
    { refresh }
  );
  setTokens(data.access, data.refresh);
  return data.access;
};

const esRutaDeAutenticacion = (url?: string) =>
  !!url && (url.includes("token/") || url.includes("password_reset/"));

type ConfigConReintento = InternalAxiosRequestConfig & { _reintentado?: boolean };

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as ConfigConReintento | undefined;

    if (
      error.response?.status !== 401 ||
      !original ||
      original._reintentado ||
      esRutaDeAutenticacion(original.url)
    ) {
      return Promise.reject(error);
    }

    if (!getRefreshToken()) {
      if (getAccessToken()) notifySessionExpired();
      return Promise.reject(error);
    }

    original._reintentado = true;

    try {
      refreshEnCurso = refreshEnCurso ?? renovarAccessToken();
      const nuevoAccess = await refreshEnCurso;
      original.headers.Authorization = `Bearer ${nuevoAccess}`;
      return api(original);
    } catch {
      // El refresh también expiró o la cuenta fue desactivada: cerrar sesión.
      notifySessionExpired();
      return Promise.reject(error);
    } finally {
      refreshEnCurso = null;
    }
  }
);

export default api;
