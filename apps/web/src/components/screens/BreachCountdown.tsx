'use client';

import clsx from 'clsx';
import { useEffect, useState } from 'react';

/** Hours:minutes left to the 72 h Board deadline; gold above 24 h, warning below. */
export function BreachCountdown({ dueAt, large }: { dueAt: string; large?: boolean }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);
  if (now === null) return <span className="text-muted">—</span>;

  const ms = new Date(dueAt).getTime() - now;
  const passed = ms <= 0;
  const h = Math.floor(Math.abs(ms) / 3_600_000);
  const m = Math.floor((Math.abs(ms) % 3_600_000) / 60_000);
  return (
    <span
      className={clsx(
        'font-semibold tabular-nums',
        large && 'font-display text-5xl',
        passed || ms < 24 * 3_600_000 ? 'text-[var(--danger)]' : 'text-accent',
      )}
    >
      {passed ? '−' : ''}
      {h}h {String(m).padStart(2, '0')}m
    </span>
  );
}
