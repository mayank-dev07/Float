'use client';

import { AlertTriangle, CheckCircle2, Download, Inbox, Percent } from 'lucide-react';
import { useState } from 'react';
import { List, Pick, Row, Stat, Stats, Title, Toolbar, ToolButton } from '@/components/dash/kit';
import { DsrStatusPill, Sla, useDsrName, useFmt } from '@/components/dash/shared';
import { downloadCsv, isOpen, isOverdue, maskName, requestsCsv, useStore, useTr } from '@/lib/store';

export default function SlaTracker() {
  const tr = useTr();
  const fmt = useFmt();
  const dsr = useDsrName();
  const s = useStore()!;
  const [filter, setFilter] = useState('ALL');
  const open = s.requests.filter(isOpen);
  const closed = s.requests.filter((r) => !isOpen(r));
  const breached = open.filter(isOverdue);
  const onTime = closed.filter((r) => r.closedAt && r.closedAt <= r.dueAt).length;
  const rows = s.requests.filter((r) =>
    filter === 'OPEN' ? isOpen(r) : filter === 'CLOSED' ? !isOpen(r) : filter === 'BREACHED' ? isOverdue(r) : filter === 'GRIEVANCE' ? r.type === 'GRIEVANCE' : true,
  );

  return (
    <>
      <Title title={tr('Grievance & DSR SLA tracker', 'शिकायत और DSR SLA ट्रैकर')} sub={tr('Open vs resolved requests. Personal data is masked.', 'खुले बनाम निपटाए गए अनुरोध। निजी डेटा छिपा है।')} />
      <Stats>
        <Stat icon={Inbox} label={tr('Open', 'खुले')} value={open.length} hint={tr('Awaiting resolution', 'समाधान लंबित')} />
        <Stat icon={CheckCircle2} label={tr('Resolved', 'निपटाए गए')} value={closed.length} hint={tr('Completed or rejected', 'पूर्ण या अस्वीकृत')} />
        <Stat icon={AlertTriangle} alert={breached.length > 0} label={tr('SLA breached', 'SLA पार')} value={breached.length} hint={tr('Act now', 'तुरंत कार्रवाई')} />
        <Stat icon={Percent} label={tr('Closed on time', 'समय पर बंद')} value={`${closed.length ? Math.round((onTime / closed.length) * 100) : 100}%`} hint={tr('Of closed requests', 'बंद अनुरोधों में')} />
      </Stats>
      <Toolbar>
        <Pick
          label={tr('Filter', 'छानें')}
          value={filter}
          onChange={setFilter}
          options={[['ALL', tr('All', 'सभी')], ['OPEN', tr('Open', 'खुले')], ['CLOSED', tr('Resolved', 'निपटाए गए')], ['BREACHED', tr('SLA breached', 'SLA पार')], ['GRIEVANCE', tr('Grievances only', 'केवल शिकायतें')]]}
        />
        <ToolButton icon={Download} onClick={() => downloadCsv('sla-report.csv', requestsCsv(rows))}>
          {tr('Export CSV', 'CSV निर्यात')}
        </ToolButton>
      </Toolbar>
      <List empty={tr('Nothing to show', 'दिखाने को कुछ नहीं')}>
        {rows.map((r) => (
          <Row key={r.id} cells={[<span key="c" className="font-semibold">{r.code}</span>, dsr(r.type), maskName(r.principal), <DsrStatusPill key="s" r={r} />, fmt.date(r.receivedAt), <Sla key="d" r={r} />]} />
        ))}
      </List>
    </>
  );
}
