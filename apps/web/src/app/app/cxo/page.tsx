'use client';

import { AlertTriangle, CheckSquare, Percent, Undo2 } from 'lucide-react';
import Link from 'next/link';
import { Donut, StackedBars, TrendChart } from '@/components/charts/Charts';
import { Panel, Stat, Stats, Title } from '@/components/dash/kit';
import { CHANNEL_NAMES, isOverdue, useStore, useTr, type Channel } from '@/lib/store';

const WEEK = 7 * 86_400_000;

export default function CxoOverview() {
  const tr = useTr();
  const s = useStore()!;
  const active = s.consents.filter((c) => c.granted);
  const withdrawn = s.consents.filter((c) => !c.granted);
  const optional = s.consents.filter((c) => !s.purposes.find((p) => p.key === c.purposeKey)?.required);
  const optIn = Math.round((optional.filter((c) => c.granted).length / Math.max(1, optional.length)) * 100);
  const breached = s.requests.filter(isOverdue).length;

  const now = Date.now();
  const trend = Array.from({ length: 12 }, (_, i) => {
    const end = now - (11 - i) * WEEK;
    const inWeek = (iso: string) => new Date(iso).getTime() > end - WEEK && new Date(iso).getTime() <= end;
    return {
      week: `W${i + 1}`,
      granted: active.filter((c) => inWeek(c.at)).length,
      withdrawn: withdrawn.filter((c) => inWeek(c.at)).length,
    };
  });
  const byPurpose = s.purposes.map((p) => ({
    name: p.name,
    granted: active.filter((c) => c.purposeKey === p.key).length,
    withdrawn: withdrawn.filter((c) => c.purposeKey === p.key).length,
  }));
  const channels = (Object.keys(CHANNEL_NAMES) as Channel[]).map((ch) => ({ name: CHANNEL_NAMES[ch], value: s.consents.filter((c) => c.channel === ch).length }));

  return (
    <>
      <Title title={tr('Executive dashboard', 'कार्यकारी डैशबोर्ड')} sub={tr('Real-time compliance governance, risk and reporting', 'रियल-टाइम अनुपालन, जोखिम और रिपोर्टिंग')} />
      <Stats>
        <Stat icon={CheckSquare} label={tr('Active consents', 'सक्रिय सहमतियाँ')} value={active.length} hint={tr('Across all purposes', 'सभी उद्देश्यों में')} />
        <Stat icon={Percent} label={tr('Opt-in rate', 'सहमति दर')} value={`${optIn}%`} hint={tr('Optional purposes', 'वैकल्पिक उद्देश्य')} />
        <Stat icon={Undo2} label={tr('Withdrawals', 'वापसी')} value={withdrawn.length} hint={tr('Currently withdrawn', 'अभी वापस ली गई')} />
        <Stat icon={AlertTriangle} alert={breached > 0} label={tr('SLA breaches', 'SLA उल्लंघन')} value={breached} hint={tr('Open past the due date', 'नियत तारीख के बाद खुले')} />
      </Stats>
      {breached > 0 && (
        <Link href="/app/cxo/requests" className="rounded-2xl border border-[var(--danger)] p-4 text-sm font-semibold text-[var(--danger)]">
          {tr(`${breached} requests are past their timeline. Open the SLA tracker →`, `${breached} अनुरोध समय-सीमा पार कर चुके हैं। SLA ट्रैकर खोलें →`)}
        </Link>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title={tr('Consents vs withdrawals (12 weeks)', 'सहमति बनाम वापसी (12 सप्ताह)')}>
          <TrendChart data={trend} aKey="granted" bKey="withdrawn" aLabel={tr('Granted', 'दी गई')} bLabel={tr('Withdrawn', 'वापस')} />
        </Panel>
        <Panel title={tr('Channel breakdown', 'चैनल विभाजन')}>
          <Donut data={channels} />
        </Panel>
      </div>
      <Panel title={tr('Consents by purpose', 'उद्देश्य अनुसार सहमति')}>
        <StackedBars data={byPurpose} xKey="name" aKey="granted" bKey="withdrawn" aLabel={tr('Granted', 'दी गई')} bLabel={tr('Withdrawn', 'वापस')} />
      </Panel>
    </>
  );
}
