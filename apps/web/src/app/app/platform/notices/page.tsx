'use client';

import { useLocale } from 'next-intl';
import { Panel, Title } from '@/components/dash/kit';
import { useFmt } from '@/components/dash/shared';
import { LANGUAGES, latestPublished, useStore, useTr } from '@/lib/store';

export default function NoticeViewer() {
  const tr = useTr();
  const fmt = useFmt();
  const s = useStore()!;
  const lang = useLocale();
  const name = LANGUAGES.find(([c]) => c === lang)?.[1];

  return (
    <>
      <Title title={tr('Notices & purposes', 'सूचनाएँ और उद्देश्य')} sub={tr('Plain-language notices for each purpose', 'हर उद्देश्य की सरल भाषा में सूचना')} />
      {s.purposes.map((p) => {
        const n = latestPublished(s.notices, p.key);
        const text = n?.text[lang];
        return (
          <Panel key={p.key} title={p.name} actions={n && <span className="text-xs text-muted">v{n.version} · {fmt.date(n.publishedAt!)}</span>}>
            {!text && (
              <p className="mb-2 text-xs text-accent">
                {tr(`Not yet available in ${name}. Showing English.`, `${name} में अभी उपलब्ध नहीं। अंग्रेज़ी दिखाई जा रही है।`)}
              </p>
            )}
            <p lang={text ? lang : 'en'} dir="auto" className="text-sm leading-relaxed">{text ?? n?.text.en}</p>
            <p className="mt-3 text-xs text-muted">
              {tr('Data used', 'उपयोग डेटा')}: {p.data} · {tr('Kept for', 'अवधि')}: {p.retention}
            </p>
          </Panel>
        );
      })}
    </>
  );
}
