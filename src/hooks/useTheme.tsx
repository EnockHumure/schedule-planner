import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

const ThemeCtx = createContext({ dark: true, toggle: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(() => localStorage.getItem('sp_theme') !== 'light');

  useEffect(() => {
    document.body.classList.toggle('light', !dark);
    localStorage.setItem('sp_theme', dark ? 'dark' : 'light');
  }, [dark]);

  return <ThemeCtx.Provider value={{ dark, toggle: () => setDark(d => !d) }}>{children}</ThemeCtx.Provider>;
}

export const useTheme = () => useContext(ThemeCtx);
