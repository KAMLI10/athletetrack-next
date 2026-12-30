'use client';
import { createContext, useContext, useState, ReactNode } from 'react';
import { load } from '@/lib/sample';
import type { Data } from '@/types';
type Store = { data: Data; update: (p: Partial<Data>) => void };
const Ctx = createContext<Store>(null!);
export const useStore = () => useContext(Ctx);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(load);
  return <Ctx.Provider value={{ data, update: p => setData(d => ({ ...d, ...p })) }}>{children}</Ctx.Provider>;
}
