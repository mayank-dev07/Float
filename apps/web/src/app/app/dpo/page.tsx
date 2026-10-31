'use client';

import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { SlaCountdown, StatusBadge } from '@/components/ui/Badge';
import { GlassCard, KpiRow, KpiTile, PageHeader } from '@/components/ui/Card';
import { formatDateTime } from '@/lib/format';
import type { MockRequest } from '@/lib/mock';
import { useApi, type Page } from '@/lib/query';

const isOpen = (r: MockRequest) => !['COMPLETED', 'REJECTED'].includes(r.status);

export default function DpoHome() {
  const t = useTranslations();
  const locale = useLocale();
  const reqs = useApi<Page<MockRequest>>('/requests');
  const ledger = useApi<Page<{ id: string; principalName: string; purpose: string; action: string; createdAt: string }>>('/consents');

  const open = (reqs.data?.data ?? []).filter(isOpen);
  const now = Date.now();
  const mine = open.filter((r) => r.assignee === 'Priya Sharma').length;
  const dueToday = open.filter((r) => {
    const d = new Date(r.dueAt).getTime() - now;
    return d >= 0 && d < 86_400_000;
  }).length;
  const overdue = open.filter((r) => new Date(r.dueAt).getTime() < now).length;
  const unassigned = open.filter((r) => !r.assignee).length;
  const awaiting = open.filter((r) => r.status === 'AWAITING_SYSTEMS').length;
  const dueSoon = [...open].sort((a, b) => a.dueAt.localeCompare(b.dueAt)).slice(0, 6);
  const withdrawals = (ledger.data?.data ?? []).filter((e) => e.action === 'WITHDRAWN').slice(0, 5);

  return (
    <>
      <PageHeader eyebrow={t('dpo.eyebrow')} title={t('dpo.title')} />
      <KpiRow>
        <KpiTile highlight label={t('dpo.assignedToMe')} value={mine} />
        <KpiTile label={t('dpo.dueToday')} value={dueToday} />
        <KpiTile label={t('dpo.overdue')} value={overdue} />
        <KpiTile label={t('dpo.unassigned')} value={unassigned} />
        <KpiTile label={t('dpo.awaitingSystems')} value={awaiting} />
      </KpiRow>

      <div className="grid gap-[22px] lg:grid-cols-[3fr_2fr]">
        <GlassCard>
          <h2 className="mb-3 font-display text-xl">{t('dpo.dueSoon')}</h2>
          <ul className="divide-y divide-[var(--line)]">
            {dueSoon.map((r) => (
              <li key={r.id}>
                <Link href={`/app/dpo/requests/${r.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm hover:text-accent">
                  <span className="font-semibold">{r.code}</span>
                  <span className="text-text-2">{t(`requestType.${r.type}`)}</span>
                  <StatusBadge status={r.status} />
                  <SlaCountdown dueAt={r.dueAt} receivedAt={r.receivedAt} />
                </Link>
              </li>
            ))}
          </ul>
        </GlassCard>
        <GlassCard>
          <h2 className="mb-3 font-display text-xl">{t('dpo.recentWithdrawals')}</h2>
          <ul className="divide-y divide-[var(--line)] text-sm">
            {withdrawals.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-2 py-3">
                <span>
                  {e.principalName} · <span className="text-text-2">{e.purpose}</span>
                </span>
                <span className="text-xs text-muted">{formatDateTime(e.createdAt, locale)}</span>
              </li>
            ))}
          </ul>
        </GlassCard>
      </div>
    </>
  );
}
