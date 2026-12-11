import { createContext, useState, useEffect, useCallback } from "react";
import type { ReactNode } from "react";
import type { AuthContextType, User } from "../types/auth.types";
import api from "../services/api";
import {
  SESSION_EXPIRED_EVENT,
  clearTokens,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from "../services/tokenStorage";

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface Props {
  children: ReactNode;
}

export const AuthProvider = ({ children }: Props) => {
  const [token, setToken] = useState<string | null>(getAccessToken());

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const isAuthenticated = !!token;

  const fetchUser = useCallback(async (currentToken: string | null) => {
    if (!currentToken) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const response = await api.get("/users/me/");
      setUser(response.data);
    } catch {
      // Si el token no se pudo renovar, el interceptor ya emitió SESSION_EXPIRED_EVENT.
      logout();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser(token);
  }, [token]);

  // El interceptor de api.ts avisa cuando la sesión expiró y no se pudo renovar.
  useEffect(() => {
    const onSessionExpired = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
  }, []);

  const login = async (access: string, refresh: string) => {
    setTokens(access, refresh);
    setToken(access);
  };

  const logout = () => {
    // Invalida el refresh token en el servidor. Es de mejor esfuerzo: si falla
    // (sin red, token ya vencido), la sesión local se cierra igual.
    const refresh = getRefreshToken();
    if (refresh) {
      api.post("token/logout/", { refresh }).catch(() => undefined);
    }
    clearTokens();
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    await fetchUser(token);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated,
        loading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};