'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Donut, SimpleBars, StackedBars, TrendChart } from '@/components/charts/Charts';
import { BreachCountdown } from '@/components/screens/BreachCountdown';
import { SlaCountdown, StatusBadge } from '@/components/ui/Badge';
import { GlassCard, KpiRow, KpiTile, PageHeader, Skeleton } from '@/components/ui/Card';
import { SegmentedControl } from '@/components/ui/Tabs';
import { formatNumber } from '@/lib/format';
import type { MockRequest } from '@/lib/mock';
import { useApi, type Page } from '@/lib/query';

interface Kpis {
  activeConsents: number; withdrawals: number; requestsReceived: number; requestsClosed: number;
  requestsPending: number; slaMetPct: number; overdue: number; openBreaches: number; avgCloseDays: number;
}
interface Breakdown {
  consentsByPurpose: { key: string; name: string; granted: number; withdrawn: number }[];
  requestsByType: { type: string; count: number }[];
  channels: { name: string; value: number }[];
}

export default function CxoOverview() {
  const t = useTranslations();
  const locale = useLocale();
  const [range, setRange] = useState<'30d' | '90d' | '12m'>('30d');
  const k = useApi<Kpis>(`/reports/kpis?range=${range}`);
  const trends = useApi<object[]>('/reports/trends?weeks=12');
  const bd = useApi<Breakdown>('/reports/breakdown');
  const reqs = useApi<Page<MockRequest>>('/requests');
  const breaches = useApi<Page<{ id: string; code: string; title: string; boardDueAt: string }>>('/breaches');

  const n = (v?: number) => (v === undefined ? '…' : formatNumber(v, locale));
  const overdue = (reqs.data?.data ?? []).filter((r) => !['COMPLETED', 'REJECTED'].includes(r.status) && new Date(r.dueAt) < new Date()).slice(0, 5);
  const breach = breaches.data?.data[0];

  return (
    <>
      <PageHeader
        eyebrow={t('cxo.eyebrow')}
        title={t('cxo.title')}
        actions={
          <SegmentedControl
            label={t('range.label')}
            value={range}
            onChange={setRange}
            options={(['30d', '90d', '12m'] as const).map((v) => ({ value: v, label: t(`range.${v}`) }))}
          />
        }
      />
      <p className="text-sm text-muted">{t('common.readOnly')} · {t('cxo.masked')}</p>

      <KpiRow>
        <KpiTile highlight label={t('kpi.activeConsents')} value={n(k.data?.activeConsents)} />
        <KpiTile label={t('kpi.withdrawals')} value={n(k.data?.withdrawals)} />
        <KpiTile label={t('kpi.requestsReceived')} value={n(k.data?.requestsReceived)} />
        <KpiTile label={t('kpi.requestsClosed')} value={n(k.data?.requestsClosed)} />
        <KpiTile label={t('kpi.requestsPending')} value={n(k.data?.requestsPending)} />
        <KpiTile label={t('kpi.slaMetPct')} value={k.data ? `${k.data.slaMetPct}%` : '…'} progress={k.data?.slaMetPct} />
        <KpiTile label={t('kpi.overdue')} value={n(k.data?.overdue)} />
        <KpiTile label={t('kpi.openBreaches')} value={n(k.data?.openBreaches)} />
      </KpiRow>

      <div className="grid gap-[22px] lg:grid-cols-2">
        <GlassCard>
          <h2 className="mb-4 font-display text-xl">{t('cxo.weekly')}</h2>
          {trends.data ? <TrendChart data={trends.data} aKey="received" bKey="closed" aLabel={t('cxo.received')} bLabel={t('cxo.closed')} /> : <Skeleton className="h-64" />}
        </GlassCard>
        <GlassCard>
          <h2 className="mb-4 font-display text-xl">{t('cxo.byPurpose')}</h2>
          {bd.data ? <StackedBars data={bd.data.consentsByPurpose} xKey="name" aKey="granted" bKey="withdrawn" aLabel={t('cxo.granted')} bLabel={t('cxo.withdrawn')} /> : <Skeleton className="h-64" />}
        </GlassCard>
        <GlassCard>
          <h2 className="mb-4 font-display text-xl">{t('cxo.byType')}</h2>
          {bd.data ? <SimpleBars data={bd.data.requestsByType.map((r) => ({ ...r, label: t(`requestType.${r.type}`) }))} xKey="label" yKey="count" /> : <Skeleton className="h-64" />}
        </GlassCard>
        <GlassCard>
          <h2 className="mb-4 font-display text-xl">{t('cxo.channels')}</h2>
          {bd.data ? <Donut data={bd.data.channels.map((c) => ({ name: t(`channel.${c.name}`), value: c.value }))} /> : <Skeleton className="h-64" />}
        </GlassCard>
      </div>

      <div className="grid gap-[22px] lg:grid-cols-[2fr_1fr]">
        <GlassCard>
          <h2 className="mb-3 font-display text-xl">{t('cxo.overdueTable')}</h2>
          <ul className="divide-y divide-[var(--line)]">
            {overdue.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <span className="font-semibold">{r.code}</span>
                <span className="text-text-2">{t(`requestType.${r.type}`)}</span>
                <StatusBadge status={r.status} />
                <SlaCountdown dueAt={r.dueAt} receivedAt={r.receivedAt} />
              </li>
            ))}
          </ul>
        </GlassCard>
        <GlassCard className="border-[var(--accent-line)]">
          <h2 className="font-display text-xl">{t('cxo.breachCard')}</h2>
          {breach && (
            <div className="mt-3 space-y-2">
              <p className="text-sm text-text-2">{breach.title}</p>
              <p className="text-xs text-muted">{t('cxo.boardIn')}</p>
              <BreachCountdown dueAt={breach.boardDueAt} large />
            </div>
          )}
        </GlassCard>
      </div>
    </>
  );
}
