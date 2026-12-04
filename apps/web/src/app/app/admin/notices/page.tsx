'use client';

import { Archive, FileEdit, FileText, Plus, Send } from 'lucide-react';
import { useState } from 'react';
import { areaClass, List, Pick, Pill, Row, Stat, Stats, Title, Toolbar, ToolButton } from '@/components/dash/kit';
import { useFmt } from '@/components/dash/shared';
import { useToast } from '@/components/ui/Toast';
import { useMe } from '@/lib/auth';
import { actions, latestPublished, useStore, useTr, type Notice } from '@/lib/store';

function Draft({ notice, actor }: { notice: Notice; actor: string }) {
  const tr = useTr();
  const toast = useToast();
  const [text, setText] = useState(notice.text.en ?? '');
  const save = () => actions.saveDraft(actor, notice.id, 'en', text);
  return (
    <div className="space-y-3">
      <textarea rows={4} aria-label={tr('English notice text', 'अंग्रेज़ी सूचना')} value={text} onChange={(e) => setText(e.target.value)} className={areaClass} />
      <div className="flex flex-wrap gap-2">
        <ToolButton
          onClick={() => {
            save();
            toast(tr('Draft saved', 'प्रारूप सहेजा गया'));
          }}
        >
          {tr('Save draft', 'प्रारूप सहेजें')}
        </ToolButton>
        <ToolButton
          primary
          icon={Send}
          disabled={!text.trim()}
          onClick={() => {
            save();
            actions.publish(actor, notice.id);
            toast(tr('Published', 'प्रकाशित'));
          }}
        >
          {tr('Publish', 'प्रकाशित करें')}
        </ToolButton>
      </div>
      <p className="text-xs text-muted">
        {tr('Translations are managed on the Languages page. Once published this version cannot be changed.', 'अनुवाद भाषाएँ पृष्ठ पर संभालें। प्रकाशन के बाद यह संस्करण बदला नहीं जा सकता।')}
      </p>
    </div>
  );
}

export default function NoticeVersions() {
  const tr = useTr();
  const fmt = useFmt();
  const s = useStore()!;
  const { data: me } = useMe();
  const [purpose, setPurpose] = useState(s.purposes[0].key);
  const versions = s.notices.filter((n) => n.purposeKey === purpose).sort((a, b) => b.version - a.version);
  const hasDraft = versions.some((n) => n.status === 'DRAFT');
  const live = latestPublished(s.notices, purpose);
  const published = s.notices.filter((n) => n.status === 'PUBLISHED');

  return (
    <>
      <Title title={tr('Notice templates & versions', 'सूचना साँचे और संस्करण')} sub={tr('Create, edit and publish consent notices. Past versions stay immutable.', 'सहमति सूचनाएँ बनाएँ, संपादित करें, प्रकाशित करें। पुराने संस्करण अपरिवर्तनीय रहते हैं।')} />
      <Stats>
        <Stat icon={FileText} label={tr('Purposes', 'उद्देश्य')} value={s.purposes.length} hint={tr('Each has its own notice', 'हर एक की अपनी सूचना')} />
        <Stat icon={Send} label={tr('Published versions', 'प्रकाशित संस्करण')} value={published.length} hint={tr('Immutable', 'अपरिवर्तनीय')} />
        <Stat icon={FileEdit} label={tr('Drafts', 'प्रारूप')} value={s.notices.length - published.length} hint={tr('Editable', 'संपादन योग्य')} />
        <Stat icon={Archive} label={tr('Superseded', 'पुराने')} value={published.filter((n) => latestPublished(s.notices, n.purposeKey).id !== n.id).length} hint={tr('Kept for audit', 'ऑडिट हेतु सुरक्षित')} />
      </Stats>
      <Toolbar>
        <Pick label={tr('Purpose', 'उद्देश्य')} value={purpose} onChange={setPurpose} options={s.purposes.map((p) => [p.key, p.name])} />
        <ToolButton primary icon={Plus} disabled={hasDraft} onClick={() => actions.newDraft(me!.name, purpose)}>
          {tr('New version', 'नया संस्करण')}
        </ToolButton>
      </Toolbar>
      <List empty={tr('No versions yet', 'अभी कोई संस्करण नहीं')}>
        {versions.map((n) => (
          <Row
            key={n.id}
            cells={[
              <span key="v" className="font-semibold">v{n.version}</span>,
              <Pill key="s" tone={n.status === 'DRAFT' ? 'gold' : n.id === live?.id ? 'good' : 'quiet'}>
                {n.status === 'DRAFT' ? tr('Draft', 'प्रारूप') : n.id === live?.id ? tr('Live', 'लागू') : tr('Archived', 'पुराना')}
              </Pill>,
              n.publishedAt ? fmt.date(n.publishedAt) : '—',
              tr(`${Object.keys(n.text).length} languages`, `${Object.keys(n.text).length} भाषाएँ`),
            ]}
          >
            {n.status === 'DRAFT' ? <Draft notice={n} actor={me!.name} /> : <p className="text-text-2">{n.text.en}</p>}
          </Row>
        ))}
      </List>
    </>
  );
}
