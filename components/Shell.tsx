'use client';
import { ReactNode, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Header from './Header';
import Backdrop from './Backdrop';
import { StoreProvider } from './store';

export default function Shell({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(true);
  const pathname = usePathname();
  useEffect(() => setDark(document.documentElement.classList.contains('dark')), []);
  // The Settings page changes the theme through this event, so the header icon stays correct.
  useEffect(() => {
    const change = (e: Event) => {
      const on = (e as CustomEvent<string>).detail === 'dark';
      document.documentElement.classList.toggle('dark', on);
      localStorage.setItem('theme', on ? 'dark' : 'light');
      setDark(on);
    };
    window.addEventListener('theme', change);
    return () => window.removeEventListener('theme', change);
  }, []);
  const toggle = () => {
    document.documentElement.classList.toggle('dark', !dark);
    localStorage.setItem('theme', dark ? 'light' : 'dark');
    setDark(!dark);
  };
  const wide = pathname === '/' || pathname.startsWith('/join');
  return (
    <StoreProvider>
      <div className={`${pathname.split('/').pop()} relative isolate min-h-screen bg-bg`}>
        {!/\/(athlete|coach|club|account|chat)$/.test(pathname) && <Backdrop />}
        <Header dark={dark} toggle={toggle} />
        <main className={wide ? '' : 'mx-auto max-w-6xl p-4 py-8'}>{children}</main>
      </div>
    </StoreProvider>
  );
}
