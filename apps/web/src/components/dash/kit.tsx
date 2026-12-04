'use client';

import clsx from 'clsx';
import { ChevronDown, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { EmptyState } from '@/components/ui/Card';

export function Title({ title, sub }: { title: string; sub: string }) {
  return (
    <header>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-1 text-sm text-text-2">{sub}</p>
    </header>
  );
}

export function Stats({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(190px,1fr))]">{children}</div>;
}

export function Stat({ label, value, hint, icon: Icon, alert }: { label: string; value: string | number; hint: string; icon: LucideIcon; alert?: boolean }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold">{label}</p>
        <Icon className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.6} aria-hidden />
      </div>
      <p className={clsx('mt-4 text-3xl font-bold tabular-nums', alert && 'text-[var(--danger)]')}>{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </div>
  );
}

export function Toolbar({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center justify-end gap-2 print:hidden">{children}</div>;
}

export function ToolButton({ primary, icon: Icon, children, className, ...rest }: { primary?: boolean; icon?: LucideIcon } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={clsx(
        'inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:pointer-events-none disabled:opacity-40',
        primary ? 'bg-accent text-ink hover:brightness-110' : 'border border-[var(--border)] bg-surface hover:bg-[var(--surface-hover)]',
        className,
      )}
    >
      {Icon && <Icon className="h-4 w-4" strokeWidth={1.8} aria-hidden />}
      {children}
    </button>
  );
}

export const fieldClass =
  'h-10 rounded-xl border border-[var(--border)] bg-surface-2 px-3 text-sm placeholder:text-muted focus:border-[var(--accent-line)]';
export const areaClass =
  'w-full rounded-xl border border-[var(--border)] bg-surface-2 p-3 text-sm placeholder:text-muted focus:border-[var(--accent-line)]';

export function Pick({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={clsx(fieldClass, 'bg-[var(--ink)]')}>
      {options.map(([v, text]) => (
        <option key={v} value={v}>
          {text}
        </option>
      ))}
    </select>
  );
}

export function Panel({ title, children, actions }: { title?: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className="glass rounded-2xl p-5">
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">{title}</h2>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Pill({ tone = 'quiet', children }: { tone?: 'good' | 'gold' | 'bad' | 'quiet'; children: React.ReactNode }) {
  return (
    <span
      className={clsx(
        'inline-flex w-fit items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold',
        tone === 'good' && 'bg-emerald-500/15 text-emerald-500',
        tone === 'gold' && 'bg-accent-soft text-accent',
        tone === 'bad' && 'bg-red-500/15 text-[var(--danger)]',
        tone === 'quiet' && 'bg-surface-2 text-text-2',
      )}
    >
      {children}
    </span>
  );
}

export function List({ children, empty }: { children: React.ReactNode[]; empty: string }) {
  return children.length ? <div className="space-y-2">{children}</div> : <Panel><EmptyState title={empty} /></Panel>;
}

/** One record as a card row; opens to show details when it has children. */
export function Row({ cells, children }: { cells: React.ReactNode[]; children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const body = (
    <>
      <span className="grid flex-1 items-center gap-x-4 gap-y-1 text-left [grid-template-columns:repeat(auto-fit,minmax(130px,1fr))]">
        {cells.map((c, i) => (
          <span key={i} className="min-w-0 break-words">
            {c}
          </span>
        ))}
      </span>
      {children && <ChevronDown className={clsx('h-4 w-4 shrink-0 text-muted transition', open && 'rotate-180')} aria-hidden />}
    </>
  );
  return (
    <div className="glass rounded-2xl text-sm">
      {children ? (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 px-5 py-4">
          {body}
        </button>
      ) : (
        <div className="flex items-center gap-3 px-5 py-4">{body}</div>
      )}
      {open && <div className="border-t border-[var(--line)] px-5 py-4">{children}</div>}
    </div>
  );
}
