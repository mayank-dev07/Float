'use client';

import { useLocale, useTranslations } from 'next-intl';
import { StatusBadge } from '@/components/ui/Badge';
import { GlassCard, PageHeader } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { formatDate } from '@/lib/format';
import { useApi } from '@/lib/query';

interface T { id: string; name: string; slug: string; plan: string; status: string; users: number; createdAt: string }

export default function Tenants() {
  const t = useTranslations();
  const locale = useLocale();
  const { data, isLoading } = useApi<{ data: T[] }>('/platform/tenants');
  return (
    <>
      <PageHeader eyebrow={t('platform.eyebrow')} title={t('platform.tenantsTitle')} />
      <GlassCard>
        <DataTable
          loading={isLoading}
          emptyTitle={t('common.noResults')}
          rows={data?.data ?? []}
          columns={[
            { key: 'name', header: t('table.name'), cell: (x) => <span className="font-semibold">{x.name}</span>, sortValue: (x) => x.name },
            { key: 'slug', header: t('table.slug'), cell: (x) => x.slug },
            { key: 'plan', header: t('table.plan'), cell: (x) => x.plan },
            { key: 'status', header: t('table.status'), cell: (x) => <StatusBadge status={x.status} /> },
            { key: 'users', header: t('table.users'), cell: (x) => x.users },
            { key: 'created', header: t('table.created'), cell: (x) => formatDate(x.createdAt, locale) },
          ]}
        />
      </GlassCard>
    </>
  );
}
