'use client';

import { Database, Download, FileText, History, UserCog } from 'lucide-react';
import { useState } from 'react';
import { List, Pick, Pill, Row, Stat, Stats, Title, Toolbar, ToolButton } from '@/components/dash/kit';
import { useFmt } from '@/components/dash/shared';
import { downloadCsv, useStore, useTr } from '@/lib/store';

export default function AuditTrail() {
  const tr = useTr();
  const fmt = useFmt();
  const s = useStore()!;
  const [filter, setFilter] = useState('ALL');
  const names: Record<string, string> = { SCHEMA: tr('Schema change', 'स्कीमा बदलाव'), ADMIN: tr('Admin update', 'प्रशासन बदलाव'), NOTICE: tr('Notice deployment', 'सूचना प्रकाशन') };
  // Consent and request events name data principals, so Admin does not see them.
  const system = s.audit.filter((a) => a.category in names);
  const rows = system.filter((a) => filter === 'ALL' || a.category === filter);
  const count = (c: string) => system.filter((a) => a.category === c).length;

  return (
    <>
      <Title title={tr('Audit trail', 'ऑडिट ट्रेल')} sub={tr('Live log of schema changes, admin updates and notice deployments', 'स्कीमा, प्रशासन और सूचना बदलावों का लाइव लॉग')} />
      <Stats>
        <Stat icon={History} label={tr('All events', 'सभी घटनाएँ')} value={system.length} hint={tr('Append only', 'केवल जोड़ा जाता है')} />
        <Stat icon={Database} label={tr('Schema changes', 'स्कीमा बदलाव')} value={count('SCHEMA')} hint={tr('Data model', 'डेटा मॉडल')} />
        <Stat icon={UserCog} label={tr('Admin updates', 'प्रशासन बदलाव')} value={count('ADMIN')} hint={tr('Users and access', 'उपयोगकर्ता और पहुँच')} />
        <Stat icon={FileText} label={tr('Notice deployments', 'सूचना प्रकाशन')} value={count('NOTICE')} hint={tr('Drafts and publishes', 'प्रारूप और प्रकाशन')} />
      </Stats>
      <Toolbar>
        <Pick label={tr('Filter', 'छानें')} value={filter} onChange={setFilter} options={[['ALL', tr('All events', 'सभी घटनाएँ')], ...Object.entries(names)]} />
        <ToolButton primary icon={Download} onClick={() => downloadCsv('audit-log.csv', [['Time', 'Actor', 'Category', 'Event'], ...rows.map((a) => [a.at, a.actor, a.category, a.event])])}>
          {tr('Export log', 'लॉग निर्यात')}
        </ToolButton>
      </Toolbar>
      <List empty={tr('No events', 'कोई घटना नहीं')}>
        {rows.map((a) => (
          <Row key={a.id} cells={[<span key="t" className="text-text-2">{fmt.time(a.at)}</span>, <span key="a" className="font-semibold">{a.actor}</span>, <Pill key="c">{names[a.category]}</Pill>, a.event]} />
        ))}
      </List>
    </>
  );
}
