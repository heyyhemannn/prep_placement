'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
const KEY = 'campus-theme';
const Ctx = createContext({ theme: 'light', toggle() {} });
// Runs before paint (inlined in <head>) so the saved or system theme shows without a flash.
export const themeScript = `try{var t=localStorage.getItem('${KEY}');if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme='light';}`;
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');
  useEffect(() => { setTheme(document.documentElement.dataset.theme || 'light'); }, []);
  const toggle = useCallback(() => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'dark' ? '#070D10' : '#0E1B24');
      try { localStorage.setItem(KEY, next); } catch {}
      return next;
    });
  }, []);
  return <Ctx.Provider value={{ theme, toggle }}>{children}</Ctx.Provider>;
}
export const useTheme = () => useContext(Ctx);
