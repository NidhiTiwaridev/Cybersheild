import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.ts';
import type { AuthUser } from '../types/index.ts';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  bootstrapStatus: { adminConfigured: boolean; usingEnvPasscode: boolean } | null;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (name: string, email: string, password: string) => Promise<AuthUser>;
  claimAdmin: (name: string, email: string, password: string) => Promise<AuthUser>;
  logout: () => void;
  refreshBootstrap: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [bootstrapStatus, setBootstrapStatus] = useState<{
    adminConfigured: boolean;
    usingEnvPasscode: boolean;
  } | null>(null);

  const refreshBootstrap = useCallback(async () => {
    try {
      const status = await api.getBootstrapStatus();
      setBootstrapStatus(status);
    } catch {
      setBootstrapStatus({ adminConfigured: true, usingEnvPasscode: false });
    }
  }, []);

  useEffect(() => {
    void refreshBootstrap();
  }, [refreshBootstrap]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login({ email, password });
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await api.register({ name, email, password });
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const claimAdmin = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await api.claimAdmin({ name, email, password });
      setToken(res.token);
      setUser(res.user);
      await refreshBootstrap();
      return res.user;
    },
    [refreshBootstrap]
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        bootstrapStatus,
        login,
        register,
        claimAdmin,
        logout,
        refreshBootstrap
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
