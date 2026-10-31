import clsx from 'clsx';

export function GlassCard({
  className,
  panel,
  ...rest
}: { panel?: boolean } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...rest}
      className={clsx('glass p-6', panel ? 'rounded-[var(--radius-panel)]' : 'rounded-[var(--radius-card)]', className)}
    />
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <span className="eyebrow">{children}</span>;
}

export function PageHeader({
  eyebrow,
  title,
  actions,
}: {
  eyebrow?: string;
  title: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-3">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className="font-display text-[clamp(30px,4vw,44px)] font-semibold leading-tight">{title}</h1>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function KpiTile({
  label,
  value,
  delta,
  progress,
  highlight,
}: {
  label: string;
  value: string | number;
  delta?: string;
  progress?: number;
  highlight?: boolean;
}) {
  return (
    <div
      className={clsx(
        'rounded-[var(--radius-card)] border p-5',
        highlight ? 'border-[var(--accent-line)] bg-accent-soft' : 'glass border-[var(--border)]',
      )}
    >
      <p className="text-xs font-medium text-text-2">{label}</p>
      <p className={clsx('mt-2 font-display text-4xl font-semibold', highlight && 'text-accent')}>{value}</p>
      {delta && <p className="mt-1 text-xs text-muted">{delta}</p>}
      {progress !== undefined && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--track)]">
          <div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} />
        </div>
      )}
    </div>
  );
}

export function KpiRow({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(210px,1fr))]">{children}</div>;
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="py-10 text-center">
      <p className="font-display text-lg">{title}</p>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('animate-pulse rounded-xl bg-surface-2', className)} />;
}
