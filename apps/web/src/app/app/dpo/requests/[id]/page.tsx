'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { areaClass, Panel, Pill, Title, ToolButton } from '@/components/dash/kit';
import { DsrStatusPill, Sla, Thread, useDsrName, useFmt } from '@/components/dash/shared';
import { useMe } from '@/lib/auth';
import { actions, DSR, isOpen, useStore, useTr } from '@/lib/store';

export default function TicketDetail() {
  const { id } = useParams<{ id: string }>();
  const tr = useTr();
  const fmt = useFmt();
  const dsr = useDsrName();
  const s = useStore()!;
  const { data: me } = useMe();
  const [text, setText] = useState('');
  const r = s.requests.find((x) => x.id === id);

  if (!r) return <Panel>{tr('Request not found', 'अनुरोध नहीं मिला')}</Panel>;

  const actor = me!.name;
  const open = isOpen(r);
  const verified = s.verifySteps.filter((v) => v.required).every((v) => r.verified.includes(v.id));
  // Access and erasure disclose or destroy data, so identity comes first.
  const blocked = (r.type === 'ACCESS' || r.type === 'ERASURE') && !verified;

  const close = (status: 'COMPLETED' | 'REJECTED') => {
    actions.close(actor, r.id, status, text.trim() || (status === 'COMPLETED' ? 'Your request has been resolved.' : 'Your request could not be accepted.'));
    setText('');
  };

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Title title={`${r.code} · ${dsr(r.type)}`} sub={`DPDP §${DSR[r.type].section} · ${tr('received', 'प्राप्त')} ${fmt.date(r.receivedAt)}`} />
        <Link href="/app/dpo/requests" className="text-sm text-text-2 hover:text-accent">
          ← {tr('Ticket queue', 'टिकट कतार')}
        </Link>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <DsrStatusPill r={r} />
        <Sla r={r} />
        <span className="text-sm text-text-2">{r.assignee ?? tr('Unassigned', 'बिना सौंपे')}</span>
        {r.status === 'NEW' && (
          <ToolButton primary onClick={() => actions.acknowledge(actor, r.id)}>
            {tr('Acknowledge & assign to me', 'पावती दें और मुझे सौंपें')}
          </ToolButton>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <Panel title={tr('Data principal', 'डेटा प्रिंसिपल')}>
            <p className="text-sm font-semibold">{r.principal}</p>
            <p className="text-sm text-text-2">{r.email}</p>
            <p className="mt-3 text-sm">{r.details}</p>
          </Panel>

          <Panel title={tr('Identity verification', 'पहचान सत्यापन')} actions={<Pill tone={verified ? 'good' : 'gold'}>{verified ? tr('Verified', 'सत्यापित') : tr('Pending', 'लंबित')}</Pill>}>
            <ul className="space-y-2 text-sm">
              {s.verifySteps.map((v) => (
                <li key={v.id}>
                  <label className="flex items-center gap-3">
                    <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" disabled={!open} checked={r.verified.includes(v.id)} onChange={() => actions.toggleVerify(r.id, v.id)} />
                    {v.label}
                    {!v.required && <span className="text-xs text-muted">({tr('optional', 'वैकल्पिक')})</span>}
                  </label>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title={tr('Processing execution', 'प्रसंस्करण निष्पादन')}>
            {blocked && open && (
              <p className="mb-3 text-sm text-[var(--danger)]">{tr('Verify identity before fulfilling access or erasure.', 'पहुँच या मिटाने से पहले पहचान सत्यापित करें।')}</p>
            )}
            <ul className="divide-y divide-[var(--line)] text-sm">
              {s.systems.map((sys) => (
                <li key={sys.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <span>
                    <span className="font-semibold">{sys.name}</span> <span className="text-xs text-muted">{sys.kind}</span>
                    {r.executed[sys.id] && <span className="ml-2 text-xs text-accent">✓ {r.executed[sys.id]}</span>}
                  </span>
                  <span className="flex gap-1">
                    {(
                      [
                        ['Erased', tr('Erase', 'मिटाएँ')],
                        ['Frozen', tr('Freeze', 'रोकें')],
                        ['Updated', tr('Update', 'अद्यतन')],
                      ] as const
                    ).map(([action, label]) => (
                      <ToolButton key={action} disabled={!open || blocked} onClick={() => actions.execute(actor, r.id, sys.id, action)}>
                        {label}
                      </ToolButton>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted">{tr('Webhooks are simulated; no real system is changed.', 'वेबहुक नकली हैं; कोई असली सिस्टम नहीं बदलता।')}</p>
          </Panel>
        </div>

        <Panel title={tr('Communication', 'संवाद')} actions={<Sla r={r} />}>
          <Thread messages={r.messages} />
          {open && (
            <div className="mt-4 space-y-2">
              <textarea rows={3} aria-label={tr('Message', 'संदेश')} placeholder={tr('Reply or resolution note', 'उत्तर या समाधान टिप्पणी')} value={text} onChange={(e) => setText(e.target.value)} className={areaClass} />
              <div className="flex flex-wrap gap-2">
                <ToolButton
                  disabled={!text.trim()}
                  onClick={() => {
                    actions.message(r.id, 'OFFICER', text.trim());
                    setText('');
                  }}
                >
                  {tr('Send message', 'संदेश भेजें')}
                </ToolButton>
                <ToolButton primary disabled={blocked} onClick={() => close('COMPLETED')}>
                  {tr('Resolve', 'निपटाएँ')}
                </ToolButton>
                <ToolButton className="text-[var(--danger)]" disabled={!text.trim()} onClick={() => close('REJECTED')}>
                  {tr('Reject with reason', 'कारण सहित अस्वीकारें')}
                </ToolButton>
              </div>
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
