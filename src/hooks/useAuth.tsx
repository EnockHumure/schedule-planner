import { createContext, useContext, useState, type ReactNode } from 'react';
import { type AuthUser } from '../api/client';

type Ctx = {
  user: AuthUser | null;
  token: string | null;
  setSession: (token: string, user: AuthUser) => void;
  logout: () => void;
};

const AuthCtx = createContext<Ctx>({ user: null, token: null, setSession: () => {}, logout: () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('sp_token'));
  const [user, setUser] = useState<AuthUser | null>(() => {
    const u = localStorage.getItem('sp_user');
    return u ? JSON.parse(u) : null;
  });

  const setSession = (t: string, u: AuthUser) => {
    localStorage.setItem('sp_token', t);
    localStorage.setItem('sp_user', JSON.stringify(u));
    setToken(t);
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem('sp_token');
    localStorage.removeItem('sp_user');
    setToken(null);
    setUser(null);
  };

  return <AuthCtx.Provider value={{ user, token, setSession, logout }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
