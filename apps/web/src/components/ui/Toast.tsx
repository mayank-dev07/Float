'use client';

import { createContext, useCallback, useContext, useState } from 'react';

type ToastItem = { id: number; text: string };
const Ctx = createContext<(text: string) => void>(() => {});

export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const push = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setItems((l) => [...l, { id, text }]);
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), 4000);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex max-w-[calc(100vw-2rem)] flex-col gap-2" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className="glass rounded-[var(--radius-inner)] px-5 py-3 text-sm">
            {t.text}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
