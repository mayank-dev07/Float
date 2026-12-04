'use client';

import { AlertTriangle, Inbox, UserCheck, UserX } from 'lucide-react';
import Link from 'next/link';
import { Panel, Stat, Stats, Title } from '@/components/dash/kit';
import { DsrStatusPill, Sla, useDsrName } from '@/components/dash/shared';
import { DSR, isOpen, isOverdue, OFFICER, useStore, useTr, type DsrType } from '@/lib/store';

export default function DpoHome() {
  const tr = useTr();
  const dsr = useDsrName();
  const s = useStore()!;
  const open = s.requests.filter(isOpen);
  const overdue = open.filter(isOverdue).length;
  const dueSoon = [...open].sort((a, b) => a.dueAt.localeCompare(b.dueAt)).slice(0, 6);

  return (
    <>
      <Title title={tr('Grievance Officer dashboard', 'शिकायत अधिकारी डैशबोर्ड')} sub={tr('DSR requests, consent changes and dispute resolution', 'DSR अनुरोध, सहमति बदलाव और विवाद समाधान')} />
      <Stats>
        <Stat icon={Inbox} label={tr('Open tickets', 'खुले टिकट')} value={open.length} hint={tr('All types', 'सभी प्रकार')} />
        <Stat icon={UserCheck} label={tr('Assigned to me', 'मुझे सौंपे गए')} value={open.filter((r) => r.assignee === OFFICER).length} hint={OFFICER} />
        <Stat icon={UserX} label={tr('Unassigned', 'बिना सौंपे')} value={open.filter((r) => !r.assignee).length} hint={tr('Pick these up', 'इन्हें उठाएँ')} />
        <Stat icon={AlertTriangle} alert={overdue > 0} label={tr('SLA breached', 'SLA पार')} value={overdue} hint={tr('Past the due date', 'नियत तारीख पार')} />
      </Stats>
      <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
        <Panel title={tr('Due soonest', 'सबसे पहले देय')}>
          <ul className="divide-y divide-[var(--line)]">
            {dueSoon.map((r) => (
              <li key={r.id}>
                <Link href={`/app/dpo/requests/${r.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm hover:text-accent">
                  <span className="font-semibold">{r.code}</span>
                  <span className="text-text-2">{dsr(r.type)}</span>
                  <DsrStatusPill r={r} />
                  <Sla r={r} />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title={tr('Open by request type', 'प्रकार अनुसार खुले')}>
          <ul className="divide-y divide-[var(--line)] text-sm">
            {(Object.keys(DSR) as DsrType[]).map((type) => (
              <li key={type} className="flex justify-between gap-3 py-3">
                <Link href={`/app/dpo/requests?type=${type}`} className="hover:text-accent">
                  {dsr(type)} <span className="text-xs text-muted">§{DSR[type].section}</span>
                </Link>
                <span className="font-semibold">{open.filter((r) => r.type === type).length}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
