'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { StatusBadge, SlaCountdown } from '@/components/ui/Badge';
import { GlassCard, PageHeader } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Form';
import { SegmentedControl } from '@/components/ui/Tabs';
import { formatDate, formatDateTime, formatNumber } from '@/lib/format';
import type { MockRequest } from '@/lib/mock';
import { useApi, type Page } from '@/lib/query';
import { BreachCountdown } from './BreachCountdown';

type Area = 'cxo' | 'dpo';

const CLOSED = ['COMPLETED', 'REJECTED'];

export function RequestsScreen({ area }: { area: Area }) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const { data, isLoading } = useApi<Page<MockRequest>>('/requests');
  const [tab, setTab] = useState<'all' | 'mine' | 'unassigned' | 'overdue' | 'closed'>('all');
  const [q, setQ] = useState('');
  const dpo = area === 'dpo';

  const rows = (data?.data ?? []).filter((r) => {
    const open = !CLOSED.includes(r.status);
    if (tab === 'mine' && r.assignee !== 'Priya Sharma') return false;
    if (tab === 'unassigned' && (r.assignee || !open)) return false;
    if (tab === 'overdue' && !(open && new Date(r.dueAt) < new Date())) return false;
    if (tab === 'closed' && open) return false;
    const needle = q.trim().toLowerCase();
    // CXO only ever sees masked identifiers, so only the code is searchable there.
    return !needle || r.code.toLowerCase().includes(needle) || (dpo && r.principalName.toLowerCase().includes(needle));
  });

  const columns: Column<MockRequest>[] = [
    { key: 'code', header: t('table.code'), cell: (r) => <span className="font-semibold">{r.code}</span>, sortValue: (r) => r.code },
    { key: 'principal', header: t('table.principal'), cell: (r) => (dpo ? r.principalName : r.principalEmailMasked) },
    { key: 'type', header: t('table.type'), cell: (r) => t(`requestType.${r.type}`) },
    { key: 'status', header: t('table.status'), cell: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'due',
      header: t('table.due'),
      cell: (r) => (CLOSED.includes(r.status) ? '—' : <SlaCountdown dueAt={r.dueAt} receivedAt={r.receivedAt} />),
      sortValue: (r) => r.dueAt,
    },
    { key: 'assignee', header: t('table.assignee'), cell: (r) => r.assignee ?? <span className="text-muted">{t('table.unassigned')}</span> },
    { key: 'received', header: t('table.received'), cell: (r) => formatDate(r.receivedAt, locale), sortValue: (r) => r.receivedAt },
  ];

  return (
    <>
      <PageHeader eyebrow={t(`${area}.eyebrow`)} title={t(area === 'dpo' ? 'dpo.requestsTitle' : 'cxo.requestsTitle')} />
      {!dpo && <p className="text-sm text-muted">{t('cxo.masked')}</p>}
      <GlassCard className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            label={t('dpo.filter')}
            value={tab}
            onChange={setTab}
            options={[
              { value: 'all', label: t('dpo.tabAll') },
              ...(dpo ? [{ value: 'mine' as const, label: t('dpo.tabMine') }] : []),
              { value: 'unassigned', label: t('dpo.tabUnassigned') },
              { value: 'overdue', label: t('dpo.tabOverdue') },
              { value: 'closed', label: t('dpo.tabClosed') },
            ]}
          />
          <Input aria-label={t('common.search')} placeholder={t('dpo.searchPlaceholder')} value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
        </div>
        <DataTable
          columns={columns}
          rows={rows}
          loading={isLoading}
          emptyTitle={t('common.noResults')}
          onRowClick={dpo ? (r) => router.push(`/app/dpo/requests/${r.id}`) : undefined}
          minWidth={860}
        />
      </GlassCard>
    </>
  );
}

export function LedgerScreen({ area }: { area: Area }) {
  const t = useTranslations();
  const locale = useLocale();
  const { data, isLoading } = useApi<Page<{ id: string; principalName: string; principalMasked: string; purpose: string; action: string; channel: string; noticeVersion: string; createdAt: string }>>('/consents');
  const dpo = area === 'dpo';
  return (
    <>
      <PageHeader eyebrow={t(`${area}.eyebrow`)} title={t(dpo ? 'dpo.consentsTitle' : 'cxo.consentsTitle')} />
      {!dpo && <p className="text-sm text-muted">{t('cxo.masked')}</p>}
      <GlassCard>
        <DataTable
          loading={isLoading}
          emptyTitle={t('common.noResults')}
          rows={data?.data ?? []}
          columns={[
            { key: 'p', header: t('table.principal'), cell: (r) => (dpo ? r.principalName : r.principalMasked) },
            { key: 'purpose', header: t('table.purpose'), cell: (r) => r.purpose, sortValue: (r) => r.purpose },
            { key: 'action', header: t('table.action'), cell: (r) => <StatusBadge status={r.action} /> },
            { key: 'ch', header: t('table.channel'), cell: (r) => t(`channel.${r.channel}`) },
            { key: 'n', header: t('table.notice'), cell: (r) => r.noticeVersion },
            { key: 'time', header: t('table.time'), cell: (r) => formatDateTime(r.createdAt, locale), sortValue: (r) => r.createdAt },
          ]}
        />
      </GlassCard>
    </>
  );
}

export function BreachesScreen({ area }: { area: Area }) {
  const t = useTranslations();
  const locale = useLocale();
  const { data, isLoading } = useApi<Page<{ id: string; code: string; title: string; status: string; principalsAffected: number; boardDueAt: string }>>('/breaches');
  return (
    <>
      <PageHeader eyebrow={t(`${area}.eyebrow`)} title={t(area === 'dpo' ? 'dpo.breachesTitle' : 'cxo.breachesTitle')} />
      <GlassCard>
        <DataTable
          loading={isLoading}
          emptyTitle={t('common.noResults')}
          rows={data?.data ?? []}
          columns={[
            { key: 'code', header: t('table.code'), cell: (r) => <span className="font-semibold">{r.code}</span> },
            { key: 'title', header: t('table.title'), cell: (r) => r.title },
            { key: 'status', header: t('table.status'), cell: (r) => <StatusBadge status={r.status} /> },
            { key: 'aff', header: t('table.affected'), cell: (r) => formatNumber(r.principalsAffected, locale) },
            { key: 'dl', header: t('table.deadline'), cell: (r) => <BreachCountdown dueAt={r.boardDueAt} /> },
          ]}
        />
      </GlassCard>
    </>
  );
}
