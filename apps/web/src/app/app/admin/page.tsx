'use client';

import { FileText, History, Languages, Users } from 'lucide-react';
import { Panel, Stat, Stats, Title } from '@/components/dash/kit';
import { useFmt } from '@/components/dash/shared';
import { LANGUAGES, latestPublished, useStore, useTr } from '@/lib/store';

export default function AdminHome() {
  const tr = useTr();
  const fmt = useFmt();
  const s = useStore()!;
  const system = s.audit.filter((a) => ['SCHEMA', 'ADMIN', 'NOTICE'].includes(a.category));
  const live = s.purposes.map((p) => latestPublished(s.notices, p.key)).filter(Boolean);
  const langs = new Set(live.flatMap((n) => Object.keys(n.text)));
  const drafts = s.notices.filter((n) => n.status === 'DRAFT').length;

  return (
    <>
      <Title title={tr('Admin dashboard', 'प्रशासक डैशबोर्ड')} sub={tr('System configuration, access, notices and audit integrity', 'सिस्टम विन्यास, पहुँच, सूचनाएँ और ऑडिट')} />
      <Stats>
        <Stat icon={Users} label={tr('Active personnel', 'सक्रिय कर्मी')} value={s.users.filter((u) => u.active).length} hint={tr(`${s.users.length} accounts in total`, `कुल ${s.users.length} खाते`)} />
        <Stat icon={FileText} label={tr('Live notices', 'प्रकाशित सूचनाएँ')} value={live.length} hint={tr(`${drafts} drafts pending`, `${drafts} प्रारूप लंबित`)} />
        <Stat icon={Languages} label={tr('Languages live', 'उपलब्ध भाषाएँ')} value={langs.size} hint={tr(`of ${LANGUAGES.length} (English + 22 scheduled)`, `${LANGUAGES.length} में से (अंग्रेज़ी + 22)`)} />
        <Stat icon={History} label={tr('Audit events', 'ऑडिट घटनाएँ')} value={system.length} hint={tr('Schema, admin and notice changes', 'स्कीमा, प्रशासन और सूचना बदलाव')} />
      </Stats>
      <Panel title={tr('Recent activity', 'हाल की गतिविधि')}>
        <ul className="divide-y divide-[var(--line)] text-sm">
          {system.slice(0, 8).map((a) => (
            <li key={a.id} className="flex flex-wrap justify-between gap-2 py-3">
              <span>
                <span className="font-semibold">{a.actor}</span> · {a.event}
              </span>
              <span className="text-xs text-muted">{fmt.time(a.at)}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
