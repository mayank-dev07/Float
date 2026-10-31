'use client';

import { useLocale, useTranslations } from 'next-intl';
import { StatusBadge } from '@/components/ui/Badge';
import { GlassCard, PageHeader } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { formatDateTime } from '@/lib/format';
import { useApi, type Page } from '@/lib/query';

interface U { id: string; name: string; email: string; role: string; status: string; lastLoginAt: string }

export default function AdminUsers() {
  const t = useTranslations();
  const locale = useLocale();
  const { data, isLoading } = useApi<Page<U>>('/users');
  return (
    <>
      <PageHeader eyebrow={t('admin.eyebrow')} title={t('admin.usersTitle')} />
      <GlassCard>
        <DataTable
          loading={isLoading}
          emptyTitle={t('common.noResults')}
          rows={data?.data ?? []}
          columns={[
            { key: 'name', header: t('table.name'), cell: (u) => <span className="font-semibold">{u.name}</span>, sortValue: (u) => u.name },
            { key: 'email', header: t('table.email'), cell: (u) => u.email },
            { key: 'role', header: t('table.role'), cell: (u) => t(`role.${u.role}`) },
            { key: 'status', header: t('table.status'), cell: (u) => <StatusBadge status={u.status} /> },
            { key: 'last', header: t('table.lastLogin'), cell: (u) => formatDateTime(u.lastLoginAt, locale) },
          ]}
        />
      </GlassCard>
    </>
  );
}
