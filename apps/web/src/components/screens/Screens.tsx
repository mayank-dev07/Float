'use client';

import { useLocale, useTranslations } from 'next-intl';
import { StatusBadge } from '@/components/ui/Badge';
import { GlassCard, PageHeader } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { formatDateTime, formatNumber } from '@/lib/format';
import { useApi, type Page } from '@/lib/query';
import { CHANNEL_NAMES, maskName, useStore } from '@/lib/store';
import { BreachCountdown } from './BreachCountdown';

type Area = 'cxo' | 'dpo';

export function LedgerScreen({ area }: { area: Area }) {
  const t = useTranslations();
  const locale = useLocale();
  const store = useStore();
  const dpo = area === 'dpo';
  const rows = [...(store?.consents ?? [])].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 40);
  return (
    <>
      <PageHeader eyebrow={t(`${area}.eyebrow`)} title={t(dpo ? 'dpo.consentsTitle' : 'cxo.consentsTitle')} />
      {!dpo && <p className="text-sm text-muted">{t('cxo.masked')}</p>}
      <GlassCard>
        <DataTable
          loading={!store}
          emptyTitle={t('common.noResults')}
          rows={rows}
          columns={[
            { key: 'p', header: t('table.principal'), cell: (r) => (dpo ? r.principal : maskName(r.principal)) },
            { key: 'purpose', header: t('table.purpose'), cell: (r) => store?.purposes.find((p) => p.key === r.purposeKey)?.name },
            { key: 'action', header: t('table.action'), cell: (r) => <StatusBadge status={r.granted ? 'GRANTED' : 'WITHDRAWN'} /> },
            { key: 'ch', header: t('table.channel'), cell: (r) => CHANNEL_NAMES[r.channel] },
            { key: 'n', header: t('table.notice'), cell: (r) => `v${r.noticeVersion}` },
            { key: 'time', header: t('table.time'), cell: (r) => formatDateTime(r.at, locale), sortValue: (r) => r.at },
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
