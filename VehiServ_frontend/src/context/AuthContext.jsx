import { createContext, useContext, useState, useEffect, useCallback } from "react";
import * as authApi from "@/services/authApi";
import { getMe } from "@/services/userApi";
import { getToken, clearToken } from "@/services/api";

/**
 * Authentication state comes from the backend only. The browser holds nothing
 * but the JWT; the signed-in profile is re-fetched from PostgreSQL via /users/me.
 */
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!getToken());

  useEffect(() => {
    let cancelled = false;
    if (!getToken()) {
      setLoading(false);
      return undefined;
    }
    getMe()
      .then((me) => { if (!cancelled) setUser(me); })
      .catch(() => { clearToken(); if (!cancelled) setUser(null); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await authApi.login(email, password);
    const me = data?.user ?? (await getMe());
    setUser(me);
    return me;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await authApi.registerUser(payload);
    const me = data?.user ?? (await getMe());
    setUser(me);
    return me;
  }, []);

  const logout = useCallback(() => {
    authApi.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
