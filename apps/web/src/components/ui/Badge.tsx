'use client';

import clsx from 'clsx';
import { AlertCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';

type Tone = 'solid' | 'tint' | 'quiet' | 'alert';

const TONE: Record<string, Tone> = {
  COMPLETED: 'solid',
  ACKNOWLEDGED: 'solid',
  GRANTED: 'solid',
  IN_PROGRESS: 'tint',
  AWAITING_SYSTEMS: 'tint',
  VERIFYING: 'tint',
  SENT: 'tint',
  NEW: 'quiet',
  PENDING: 'quiet',
  REJECTED: 'alert',
  FAILED: 'alert',
  WITHDRAWN: 'alert',
  OVERDUE: 'alert',
};

const toneClass: Record<Tone, string> = {
  solid: 'bg-accent text-ink',
  tint: 'bg-accent-soft border border-[var(--accent-line)] text-accent',
  quiet: 'bg-surface-2 border border-[var(--border)] text-text-2',
  alert: 'border border-[var(--danger)] text-[var(--danger)]',
};

export function toneFor(status: string): Tone {
  return TONE[status] ?? 'quiet';
}

export function StatusBadge({ status }: { status: string }) {
  const t = useTranslations('status');
  const tone = toneFor(status);
  return (
    <span className={clsx('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold', toneClass[tone])}>
      {tone === 'alert' && <AlertCircle className="h-3 w-3" aria-hidden strokeWidth={2} />}
      {t(status as never)}
    </span>
  );
}

/** Pure helper so it can be unit tested. */
export function slaState(dueAt: Date | string, receivedAt: Date | string, now = new Date()) {
  const due = new Date(dueAt).getTime();
  const recv = new Date(receivedAt).getTime();
  const msLeft = due - now.getTime();
  const days = Math.ceil(Math.abs(msLeft) / 86_400_000);
  const pctLeft = (msLeft / Math.max(1, due - recv)) * 100;
  if (msLeft < 0) return { kind: 'overdue' as const, days: Math.max(1, Math.floor(Math.abs(msLeft) / 86_400_000)), urgent: true };
  if (msLeft < 86_400_000) return { kind: 'today' as const, days: 0, urgent: true };
  return { kind: 'due' as const, days, urgent: pctLeft < 25 };
}

export function SlaCountdown({ dueAt, receivedAt }: { dueAt: string; receivedAt: string }) {
  const t = useTranslations('sla');
  const s = slaState(dueAt, receivedAt);
  const text = s.kind === 'overdue' ? t('overdue', { n: s.days }) : s.kind === 'today' ? t('today') : t('due', { n: s.days });
  return (
    <span
      className={clsx(
        'whitespace-nowrap text-xs font-semibold',
        s.kind === 'overdue' ? 'text-[var(--danger)]' : s.urgent ? 'text-accent' : 'text-text-2',
      )}
    >
      {text}
    </span>
  );
}
