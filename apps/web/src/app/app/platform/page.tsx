'use client';

import { useLocale, useTranslations } from 'next-intl';
import { GlassCard, KpiRow, KpiTile, PageHeader } from '@/components/ui/Card';
import { formatNumber } from '@/lib/format';
import { useApi } from '@/lib/query';

interface Stats {
  tenantsActive: number; tenantsSuspended: number; principals: number;
  consentEvents30d: number; requests30d: number; webhookSuccessPct: number;
}

export default function PlatformHome() {
  const t = useTranslations('platform');
  const locale = useLocale();
  const { data } = useApi<Stats>('/platform/stats');
  const n = (v?: number) => (v === undefined ? '…' : formatNumber(v, locale));
  return (
    <>
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} />
      <KpiRow>
        <KpiTile highlight label={t('tenantsActive')} value={n(data?.tenantsActive)} />
        <KpiTile label={t('tenantsSuspended')} value={n(data?.tenantsSuspended)} />
        <KpiTile label={t('principals')} value={n(data?.principals)} />
        <KpiTile label={t('consentEvents')} value={n(data?.consentEvents30d)} />
        <KpiTile label={t('requests30d')} value={n(data?.requests30d)} />
        <KpiTile label={t('webhookSuccess')} value={data ? `${data.webhookSuccessPct}%` : '…'} progress={data?.webhookSuccessPct} />
      </KpiRow>
      <GlassCard>
        <p className="text-sm text-text-2">{t('tenantsNote')}</p>
      </GlassCard>
    </>
  );
}
