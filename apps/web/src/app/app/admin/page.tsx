'use client';

import { Check, Circle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { GlassCard, KpiRow, KpiTile, PageHeader } from '@/components/ui/Card';
import { useApi } from '@/lib/query';

interface Overview {
  usersByRole: Record<string, number>;
  activePurposes: number;
  publishedNotices: { en: number; hi: number };
  apiKeys: number;
  webhookHealthPct: number;
  checklist: Record<string, boolean>;
}

const STEPS = ['purpose', 'notices', 'systems', 'apiKey', 'webhook', 'embed'] as const;

export default function AdminHome() {
  const t = useTranslations();
  const { data } = useApi<Overview>('/admin/overview');
  return (
    <>
      <PageHeader eyebrow={t('admin.eyebrow')} title={t('admin.title')} />
      <p className="text-sm text-muted">{t('admin.note')}</p>
      <KpiRow>
        <KpiTile highlight label={t('admin.activePurposes')} value={data?.activePurposes ?? '…'} />
        <KpiTile label={t('admin.publishedEn')} value={data?.publishedNotices.en ?? '…'} />
        <KpiTile label={t('admin.publishedHi')} value={data?.publishedNotices.hi ?? '…'} />
        <KpiTile label={t('admin.apiKeys')} value={data?.apiKeys ?? '…'} />
        <KpiTile label={t('admin.webhookHealth')} value={data ? `${data.webhookHealthPct}%` : '…'} progress={data?.webhookHealthPct} />
      </KpiRow>
      <div className="grid gap-[22px] lg:grid-cols-2">
        <GlassCard>
          <h2 className="mb-3 font-display text-xl">{t('admin.usersByRole')}</h2>
          <ul className="divide-y divide-[var(--line)] text-sm">
            {Object.entries(data?.usersByRole ?? {}).map(([role, n]) => (
              <li key={role} className="flex justify-between py-3">
                <span>{t(`role.${role}`)}</span>
                <span className="font-semibold">{n}</span>
              </li>
            ))}
          </ul>
        </GlassCard>
        <GlassCard>
          <h2 className="mb-3 font-display text-xl">{t('admin.checklist')}</h2>
          <ul className="space-y-3 text-sm">
            {STEPS.map((s) => {
              const done = data?.checklist[s];
              return (
                <li key={s} className="flex items-center gap-3">
                  {done ? <Check className="h-4 w-4 text-accent" aria-label="done" /> : <Circle className="h-4 w-4 text-muted" aria-label="todo" />}
                  <span className={done ? 'text-text-2' : ''}>{t(`admin.step_${s}`)}</span>
                </li>
              );
            })}
          </ul>
        </GlassCard>
      </div>
    </>
  );
}
