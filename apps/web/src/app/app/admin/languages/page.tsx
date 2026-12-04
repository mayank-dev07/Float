'use client';

import { Check, FileEdit, Languages, Minus } from 'lucide-react';
import { useState } from 'react';
import { areaClass, List, Pick, Pill, Row, Stat, Stats, Title, Toolbar, ToolButton } from '@/components/dash/kit';
import { useToast } from '@/components/ui/Toast';
import { useMe } from '@/lib/auth';
import { actions, LANGUAGES, latestPublished, useStore, useTr } from '@/lib/store';

function Translate({ id, code, initial, actor }: { id: string; code: string; initial: string; actor: string }) {
  const tr = useTr();
  const toast = useToast();
  const [text, setText] = useState(initial);
  return (
    <div className="space-y-2">
      <textarea rows={3} lang={code} dir="auto" aria-label={tr('Translation', 'अनुवाद')} placeholder={tr('Paste the reviewed translation', 'जाँचा हुआ अनुवाद डालें')} value={text} onChange={(e) => setText(e.target.value)} className={areaClass} />
      <ToolButton
        primary
        onClick={() => {
          actions.saveDraft(actor, id, code, text);
          toast(tr('Translation saved to draft', 'अनुवाद प्रारूप में सहेजा गया'));
        }}
      >
        {tr('Save translation', 'अनुवाद सहेजें')}
      </ToolButton>
    </div>
  );
}

export default function LanguagePublishing() {
  const tr = useTr();
  const s = useStore()!;
  const { data: me } = useMe();
  const [purpose, setPurpose] = useState(s.purposes[0].key);
  const draft = s.notices.find((n) => n.purposeKey === purpose && n.status === 'DRAFT');
  const working = draft ?? latestPublished(s.notices, purpose);
  const done = LANGUAGES.filter(([c]) => working?.text[c]).length;

  return (
    <>
      <Title title={tr('Multi-language publishing', 'बहुभाषी प्रकाशन')} sub={tr('Translations for the 22 languages of the Eighth Schedule, plus English', 'आठवीं अनुसूची की 22 भाषाओं और अंग्रेज़ी में अनुवाद')} />
      <Stats>
        <Stat icon={Languages} label={tr('Languages', 'भाषाएँ')} value={LANGUAGES.length} hint={tr('English + 22 scheduled', 'अंग्रेज़ी + 22')} />
        <Stat icon={Check} label={tr('Translated', 'अनूदित')} value={done} hint={working ? `v${working.version}` : '—'} />
        <Stat icon={Minus} label={tr('Missing', 'बाकी')} value={LANGUAGES.length - done} hint={tr('Need translation', 'अनुवाद चाहिए')} />
        <Stat icon={FileEdit} label={tr('Open draft', 'खुला प्रारूप')} value={draft ? `v${draft.version}` : '—'} hint={draft ? tr('Publish it on Notice versions', 'सूचना संस्करण में प्रकाशित करें') : tr('None', 'कोई नहीं')} />
      </Stats>
      <Toolbar>
        <Pick label={tr('Purpose', 'उद्देश्य')} value={purpose} onChange={setPurpose} options={s.purposes.map((p) => [p.key, p.name])} />
        {!draft && (
          <ToolButton primary icon={FileEdit} onClick={() => actions.newDraft(me!.name, purpose)}>
            {tr('Create draft to translate', 'अनुवाद के लिए प्रारूप बनाएँ')}
          </ToolButton>
        )}
      </Toolbar>
      <List empty={tr('No languages', 'कोई भाषा नहीं')}>
        {LANGUAGES.map(([code, name]) => {
          const text = working?.text[code];
          return (
            <Row
              key={`${purpose}-${draft?.id ?? 'live'}-${code}`}
              cells={[
                <span key="n" className="font-semibold">{name}</span>,
                <span key="c" className="text-muted">{code}</span>,
                <Pill key="s" tone={!text ? 'quiet' : draft ? 'gold' : 'good'}>{!text ? tr('Missing', 'बाकी') : draft ? tr('In draft', 'प्रारूप में') : tr('Published', 'प्रकाशित')}</Pill>,
              ]}
            >
              {draft ? (
                <Translate id={draft.id} code={code} initial={text ?? ''} actor={me!.name} />
              ) : text ? (
                <p lang={code} className="text-text-2">{text}</p>
              ) : undefined}
            </Row>
          );
        })}
      </List>
    </>
  );
}
