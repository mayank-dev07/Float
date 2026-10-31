'use client';

import { useLocale, useTranslations } from 'next-intl';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { SlaCountdown, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { GlassCard, PageHeader, Skeleton } from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toast';
import { formatDate } from '@/lib/format';
import type { MockRequest } from '@/lib/mock';
import { useApi } from '@/lib/query';

export default function RequestDetail() {
  const { id } = useParams<{ id: string }>();
  const t = useTranslations();
  const locale = useLocale();
  const toast = useToast();
  const { data: r, isLoading } = useApi<MockRequest | null>(`/requests/${id}`);

  if (isLoading) return <Skeleton className="h-64" />;
  if (!r) return <GlassCard>{t('dpo.notFound')}</GlassCard>;

  const closed = ['COMPLETED', 'REJECTED'].includes(r.status);
  const act = () => toast(t('dpo.actionDone'));

  return (
    <>
      <PageHeader
        eyebrow={t('dpo.detailTitle')}
        title={r.code}
        actions={
          <Link href="/app/dpo/requests" className="text-sm text-text-2 hover:text-accent">
            ← {t('nav.requests')}
          </Link>
        }
      />
      <div className="grid gap-[22px] lg:grid-cols-[3fr_2fr]">
        <div className="space-y-[22px]">
          <GlassCard className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={r.status} />
              <span className="text-sm text-text-2">{t(`requestType.${r.type}`)}</span>
              {!closed && <SlaCountdown dueAt={r.dueAt} receivedAt={r.receivedAt} />}
            </div>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted">{t('table.received')}</dt>
                <dd>{formatDate(r.receivedAt, locale)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">{t('table.channel')}</dt>
                <dd>{t(`channel.${r.channel}`)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">{t('table.assignee')}</dt>
                <dd>{r.assignee ?? t('table.unassigned')}</dd>
              </div>
            </dl>
          </GlassCard>
          <GlassCard className="space-y-2">
            <h2 className="font-display text-xl">{t('dpo.principal')}</h2>
            <p className="text-sm">{r.principalName}</p>
            <p className="text-sm text-text-2">{r.principalEmail}</p>
            <p className="text-xs text-accent">{t('dpo.verified')}</p>
          </GlassCard>
        </div>

        <GlassCard className="h-fit space-y-3">
          <div className="grid gap-2">
            <Button variant="secondary" onClick={act} disabled={closed}>{t('dpo.assignToMe')}</Button>
            <Button variant="secondary" onClick={act} disabled={closed}>{t('dpo.routeSystems')}</Button>
            <Button onClick={act} disabled={closed}>{t('dpo.complete')}</Button>
            <Button variant="danger-outline" onClick={act} disabled={closed}>{t('dpo.reject')}</Button>
          </div>
          <p className="text-xs text-muted">{t('dpo.actionsNote')}</p>
        </GlassCard>
      </div>
    </>
  );
}
