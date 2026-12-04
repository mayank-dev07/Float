'use client';

import { useLocale } from 'next-intl';
import { formatDate, formatDateTime } from '@/lib/format';
import { DSR, isOpen, isOverdue, useTr, type Message, type Request } from '@/lib/store';
import { Pill } from './kit';

export function useFmt() {
  const locale = useLocale();
  return {
    date: (iso: string) => formatDate(iso, locale),
    time: (iso: string) => formatDateTime(iso, locale),
  };
}

export function DsrStatusPill({ r }: { r: Request }) {
  const tr = useTr();
  const text = {
    NEW: tr('New', 'नया'),
    IN_PROGRESS: tr('In progress', 'प्रगति में'),
    AWAITING_SYSTEMS: tr('Awaiting systems', 'सिस्टम की प्रतीक्षा'),
    COMPLETED: tr('Resolved', 'निपटाया गया'),
    REJECTED: tr('Rejected', 'अस्वीकृत'),
  }[r.status];
  return <Pill tone={r.status === 'COMPLETED' ? 'good' : r.status === 'REJECTED' ? 'bad' : r.status === 'NEW' ? 'quiet' : 'gold'}>{text}</Pill>;
}

export function Sla({ r }: { r: Request }) {
  const tr = useTr();
  const fmt = useFmt();
  if (!isOpen(r)) return <span className="text-xs text-muted">{tr('Closed', 'बंद')} {r.closedAt && fmt.date(r.closedAt)}</span>;
  const days = Math.ceil(Math.abs(new Date(r.dueAt).getTime() - Date.now()) / 86_400_000);
  return isOverdue(r) ? (
    <Pill tone="bad">{tr(`SLA breached · ${days}d`, `SLA पार · ${days} दिन`)}</Pill>
  ) : (
    <Pill tone={days <= 5 ? 'gold' : 'quiet'}>{tr(`Due in ${days}d`, `${days} दिन शेष`)}</Pill>
  );
}

export function useDsrName() {
  const tr = useTr();
  return (type: Request['type']) => tr(DSR[type].en, DSR[type].hi);
}

export function Thread({ messages }: { messages: Message[] }) {
  const tr = useTr();
  const fmt = useFmt();
  if (!messages.length) return <p className="text-sm text-muted">{tr('No messages yet.', 'अभी कोई संदेश नहीं।')}</p>;
  const who = { OFFICER: tr('Grievance Officer', 'शिकायत अधिकारी'), PRINCIPAL: tr('Data principal', 'डेटा प्रिंसिपल'), SYSTEM: tr('System', 'सिस्टम') };
  return (
    <ul className="space-y-2">
      {messages.map((m, i) => (
        <li key={i} className="rounded-xl bg-surface-2 p-3 text-sm">
          <p className="text-xs text-muted">
            {who[m.from]} · {fmt.time(m.at)}
          </p>
          <p className="mt-1">{m.text}</p>
        </li>
      ))}
    </ul>
  );
}
