'use client';

import clsx from 'clsx';
import { AlertTriangle, CheckCircle2, Download, Filter, Inbox, UserX } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fieldClass, List, Pick, Row, Stat, Stats, Title, Toolbar, ToolButton } from '@/components/dash/kit';
import { DsrStatusPill, Sla, useDsrName, useFmt } from '@/components/dash/shared';
import { downloadCsv, DSR, isOpen, isOverdue, OFFICER, requestsCsv, useStore, useTr, type DsrType } from '@/lib/store';

export default function TicketQueue() {
  const tr = useTr();
  const fmt = useFmt();
  const dsr = useDsrName();
  const s = useStore()!;
  const [type, setType] = useState<'ALL' | DsrType>('ALL');
  const [view, setView] = useState('ALL');
  const [q, setQ] = useState('');

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('type');
    if (t && t in DSR) setType(t as DsrType);
  }, []);

  const open = s.requests.filter(isOpen);
  const needle = q.trim().toLowerCase();
  const rows = s.requests.filter(
    (r) =>
      (type === 'ALL' || r.type === type) &&
      (view === 'OPEN' ? isOpen(r) : view === 'MINE' ? r.assignee === OFFICER : view === 'OVERDUE' ? isOverdue(r) : view === 'CLOSED' ? !isOpen(r) : true) &&
      (!needle || r.code.toLowerCase().includes(needle) || r.principal.toLowerCase().includes(needle)),
  );

  const tabs: ['ALL' | DsrType, string][] = [['ALL', tr('All tickets', 'सभी टिकट')], ...(Object.keys(DSR) as DsrType[]).map((k) => [k, `${dsr(k)} · §${DSR[k].section}`] as [DsrType, string])];

  return (
    <>
      <Title title={tr('Ticket queue', 'टिकट कतार')} sub={tr('Incoming data principal requests by type', 'डेटा प्रिंसिपल के अनुरोध, प्रकार अनुसार')} />
      <Stats>
        <Stat icon={Inbox} label={tr('Open', 'खुले')} value={open.length} hint={tr('Awaiting resolution', 'समाधान लंबित')} />
        <Stat icon={UserX} label={tr('Unassigned', 'बिना सौंपे')} value={open.filter((r) => !r.assignee).length} hint={tr('No owner yet', 'अभी कोई नहीं')} />
        <Stat icon={AlertTriangle} alert={open.some(isOverdue)} label={tr('SLA breached', 'SLA पार')} value={open.filter(isOverdue).length} hint={tr('Act now', 'तुरंत कार्रवाई')} />
        <Stat icon={CheckCircle2} label={tr('Resolved', 'निपटाए गए')} value={s.requests.length - open.length} hint={tr('Closed tickets', 'बंद टिकट')} />
      </Stats>
      <div className="flex flex-wrap gap-2">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={type === key}
            onClick={() => setType(key)}
            className={clsx('rounded-full border px-3 py-1.5 text-xs font-semibold', type === key ? 'border-[var(--accent-line)] bg-accent-soft text-accent' : 'border-[var(--border)] text-text-2 hover:text-paper')}
          >
            {label} ({s.requests.filter((r) => key === 'ALL' || r.type === key).length})
          </button>
        ))}
      </div>
      <Toolbar>
        <Filter className="h-4 w-4 text-muted" aria-hidden />
        <input aria-label={tr('Search', 'खोजें')} placeholder={tr('Search code or name', 'कोड या नाम खोजें')} value={q} onChange={(e) => setQ(e.target.value)} className={fieldClass} />
        <Pick
          label={tr('Filter', 'छानें')}
          value={view}
          onChange={setView}
          options={[['ALL', tr('All', 'सभी')], ['OPEN', tr('Open', 'खुले')], ['MINE', tr('Assigned to me', 'मुझे सौंपे गए')], ['OVERDUE', tr('SLA breached', 'SLA पार')], ['CLOSED', tr('Closed', 'बंद')]]}
        />
        <ToolButton icon={Download} onClick={() => downloadCsv('tickets.csv', requestsCsv(rows))}>
          {tr('Export CSV', 'CSV निर्यात')}
        </ToolButton>
      </Toolbar>
      <List empty={tr('No matching tickets', 'कोई मेल खाता टिकट नहीं')}>
        {rows.map((r) => (
          <Link key={r.id} href={`/app/dpo/requests/${r.id}`} className="block transition hover:brightness-125">
            <Row
              cells={[
                <span key="c" className="font-semibold">{r.code}</span>,
                r.principal,
                dsr(r.type),
                <DsrStatusPill key="s" r={r} />,
                <span key="a" className="text-text-2">{r.assignee ?? tr('Unassigned', 'बिना सौंपे')}</span>,
                fmt.date(r.receivedAt),
                <Sla key="d" r={r} />,
              ]}
            />
          </Link>
        ))}
      </List>
    </>
  );
}
