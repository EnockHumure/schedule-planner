import { createContext, useContext, useState, type ReactNode } from 'react';

type Ctx = { email: string | null; login: (e: string) => void; logout: () => void };
const AuthCtx = createContext<Ctx>({ email: null, login: () => {}, logout: () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState<string | null>(() => localStorage.getItem('sp_user'));

  const login = (e: string) => { localStorage.setItem('sp_user', e); setEmail(e); };
  const logout = () => { localStorage.removeItem('sp_user'); setEmail(null); };

  return <AuthCtx.Provider value={{ email, login, logout }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
