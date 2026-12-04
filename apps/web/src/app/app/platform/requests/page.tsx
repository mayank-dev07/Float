'use client';

import { CheckCircle2, Clock, Inbox, Plus } from 'lucide-react';
import { useState } from 'react';
import { areaClass, List, Panel, Pick, Row, Stat, Stats, Title, Toolbar, ToolButton } from '@/components/dash/kit';
import { DsrStatusPill, Sla, Thread, useDsrName, useFmt } from '@/components/dash/shared';
import { useToast } from '@/components/ui/Toast';
import { actions, DSR, isOpen, PRINCIPAL, useStore, useTr, type DsrType, type Request } from '@/lib/store';

function Conversation({ r }: { r: Request }) {
  const tr = useTr();
  const [text, setText] = useState('');
  return (
    <div className="space-y-3">
      <p>{r.details}</p>
      <Thread messages={r.messages} />
      {isOpen(r) && (
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            actions.message(r.id, 'PRINCIPAL', text.trim());
            setText('');
          }}
        >
          <textarea rows={2} aria-label={tr('Reply', 'उत्तर')} value={text} onChange={(e) => setText(e.target.value)} className={areaClass} />
          <ToolButton type="submit" disabled={!text.trim()}>
            {tr('Send reply', 'उत्तर भेजें')}
          </ToolButton>
        </form>
      )}
    </div>
  );
}

export default function MyRequests() {
  const tr = useTr();
  const fmt = useFmt();
  const dsr = useDsrName();
  const toast = useToast();
  const s = useStore()!;
  const [adding, setAdding] = useState(false);
  const [type, setType] = useState<DsrType>('ACCESS');
  const [details, setDetails] = useState('');
  const mine = s.requests.filter((r) => r.principal === PRINCIPAL.name).sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));

  return (
    <>
      <Title title={tr('My requests', 'मेरे अनुरोध')} sub={tr('Exercise your rights and track progress', 'अपने अधिकारों का उपयोग करें और प्रगति देखें')} />
      <Stats>
        <Stat icon={Inbox} label={tr('Total', 'कुल')} value={mine.length} hint={tr('Submitted by you', 'आपके भेजे हुए')} />
        <Stat icon={Clock} label={tr('In progress', 'प्रगति में')} value={mine.filter(isOpen).length} hint={tr('Being handled', 'प्रक्रिया में')} />
        <Stat icon={CheckCircle2} label={tr('Closed', 'बंद')} value={mine.filter((r) => !isOpen(r)).length} hint={tr('Resolved or rejected', 'निपटाए या अस्वीकृत')} />
      </Stats>
      <Toolbar>
        <ToolButton primary icon={Plus} onClick={() => setAdding(!adding)}>
          {tr('New request', 'नया अनुरोध')}
        </ToolButton>
      </Toolbar>
      {adding && (
        <Panel title={tr('New request', 'नया अनुरोध')}>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!details.trim()) return;
              actions.submitRequest(type, details.trim());
              setDetails('');
              setAdding(false);
              toast(tr('Request submitted', 'अनुरोध भेजा गया'));
            }}
          >
            <Pick label={tr('Request type', 'अनुरोध प्रकार')} value={type} onChange={(v) => setType(v as DsrType)} options={(Object.keys(DSR) as DsrType[]).map((k) => [k, dsr(k)])} />
            <textarea required rows={3} aria-label={tr('Details', 'विवरण')} placeholder={tr('Tell us what you need', 'बताएँ आपको क्या चाहिए')} value={details} onChange={(e) => setDetails(e.target.value)} className={areaClass} />
            <ToolButton primary type="submit" disabled={!details.trim()}>
              {tr('Submit', 'भेजें')}
            </ToolButton>
          </form>
        </Panel>
      )}
      <List empty={tr('You have not raised any requests', 'आपने कोई अनुरोध नहीं भेजा')}>
        {mine.map((r) => (
          <Row key={r.id} cells={[<span key="c" className="font-semibold">{r.code}</span>, dsr(r.type), <DsrStatusPill key="s" r={r} />, fmt.date(r.receivedAt), <Sla key="d" r={r} />]}>
            <Conversation r={r} />
          </Row>
        ))}
      </List>
    </>
  );
}
