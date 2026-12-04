'use client';

import { Archive, CheckSquare, FileText, Percent } from 'lucide-react';
import { List, Pill, Row, Stat, Stats, Title } from '@/components/dash/kit';
import { latestPublished, useStore, useTr } from '@/lib/store';

export default function NoticeDistribution() {
  const tr = useTr();
  const s = useStore()!;
  const active = s.consents.filter((c) => c.granted);
  const rows = s.notices
    .filter((n) => n.status === 'PUBLISHED')
    .map((n) => {
      const total = active.filter((c) => c.purposeKey === n.purposeKey).length;
      const count = active.filter((c) => c.purposeKey === n.purposeKey && c.noticeVersion === n.version).length;
      return { n, count, pct: total ? Math.round((count / total) * 100) : 0, live: latestPublished(s.notices, n.purposeKey).id === n.id };
    });
  const onLive = rows.filter((r) => r.live).reduce((sum, r) => sum + r.count, 0);

  return (
    <>
      <Title title={tr('Notice distribution', 'सूचना वितरण')} sub={tr('Active consents across notice versions', 'सूचना संस्करणों में सक्रिय सहमतियाँ')} />
      <Stats>
        <Stat icon={FileText} label={tr('Published versions', 'प्रकाशित संस्करण')} value={rows.length} hint={tr('All purposes', 'सभी उद्देश्य')} />
        <Stat icon={CheckSquare} label={tr('On current version', 'नए संस्करण पर')} value={onLive} hint={tr('Active consents', 'सक्रिय सहमतियाँ')} />
        <Stat icon={Archive} label={tr('On older versions', 'पुराने संस्करण पर')} value={active.length - onLive} hint={tr('May need a fresh notice', 'नई सूचना की ज़रूरत हो सकती है')} />
        <Stat icon={Percent} label={tr('Current coverage', 'वर्तमान कवरेज')} value={`${active.length ? Math.round((onLive / active.length) * 100) : 0}%`} hint={tr('Of active consents', 'सक्रिय सहमतियों में')} />
      </Stats>
      <List empty={tr('No published notices', 'कोई प्रकाशित सूचना नहीं')}>
        {rows.map(({ n, count, pct, live }) => (
          <Row
            key={n.id}
            cells={[
              <span key="p" className="font-semibold">
                {s.purposes.find((p) => p.key === n.purposeKey)?.name} · v{n.version}
              </span>,
              <Pill key="s" tone={live ? 'good' : 'quiet'}>{live ? tr('Live', 'लागू') : tr('Older', 'पुराना')}</Pill>,
              tr(`${count} consents`, `${count} सहमतियाँ`),
              <span key="b" className="flex items-center gap-2">
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--track)]">
                  <span className="block h-full bg-accent" style={{ width: `${pct}%` }} />
                </span>
                <span className="text-xs tabular-nums">{pct}%</span>
              </span>,
            ]}
          />
        ))}
      </List>
    </>
  );
}
