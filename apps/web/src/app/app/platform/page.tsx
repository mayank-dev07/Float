'use client';

import clsx from 'clsx';
import { CheckSquare, Inbox, Undo2, UserPlus } from 'lucide-react';
import { List, Pill, Row, Stat, Stats, Title } from '@/components/dash/kit';
import { useFmt } from '@/components/dash/shared';
import { useToast } from '@/components/ui/Toast';
import { actions, CHANNEL_NAMES, isOpen, PRINCIPAL, useStore, useTr } from '@/lib/store';

export default function MyConsents() {
  const tr = useTr();
  const fmt = useFmt();
  const toast = useToast();
  const s = useStore()!;
  const mine = s.consents.filter((c) => c.principal === PRINCIPAL.name);

  return (
    <>
      <Title title={tr('My consents', 'मेरी सहमतियाँ')} sub={tr('See what you have agreed to, and withdraw it in one click', 'देखें आपने किन बातों पर सहमति दी है और एक क्लिक में वापस लें')} />
      <Stats>
        <Stat icon={CheckSquare} label={tr('Active consents', 'सक्रिय सहमतियाँ')} value={mine.filter((c) => c.granted).length} hint={tr('Currently granted', 'अभी दी हुई')} />
        <Stat icon={Undo2} label={tr('Withdrawn', 'वापस ली गई')} value={mine.filter((c) => !c.granted).length} hint={tr('No longer processed', 'अब उपयोग नहीं')} />
        <Stat icon={Inbox} label={tr('Open requests', 'खुले अनुरोध')} value={s.requests.filter((r) => r.principal === PRINCIPAL.name && isOpen(r)).length} hint={tr('Being handled', 'प्रक्रिया में')} />
        <Stat icon={UserPlus} label={tr('Nominee', 'नामित व्यक्ति')} value={s.nominee ? 1 : 0} hint={s.nominee?.name ?? tr('Not nominated', 'नामित नहीं')} />
      </Stats>
      <List empty={tr('No consents', 'कोई सहमति नहीं')}>
        {mine.map((c) => {
          const p = s.purposes.find((x) => x.key === c.purposeKey)!;
          return (
            <div key={c.id} className="glass flex flex-wrap items-center gap-4 rounded-2xl p-5 text-sm">
              <div className="min-w-60 flex-1">
                <p className="font-semibold">{p.name}</p>
                <p className="text-text-2">{tr('Data used', 'उपयोग डेटा')}: {p.data}</p>
                <p className="text-xs text-muted">
                  {tr('Kept for', 'अवधि')}: {p.retention} · {c.granted ? tr('Granted', 'दी गई') : tr('Withdrawn', 'वापस ली')} {fmt.time(c.at)} · {CHANNEL_NAMES[c.channel]} · {tr('notice', 'सूचना')} v{c.noticeVersion}
                </p>
              </div>
              {p.required ? (
                <Pill tone="gold">{tr('Needed to serve you', 'सेवा के लिए ज़रूरी')}</Pill>
              ) : (
                <button
                  type="button"
                  role="switch"
                  aria-checked={c.granted}
                  aria-label={p.name}
                  onClick={() => {
                    actions.setConsent(c.id, !c.granted);
                    toast(c.granted ? tr('Consent withdrawn', 'सहमति वापस ली गई') : tr('Consent granted', 'सहमति दी गई'));
                  }}
                  className={clsx('relative h-7 w-12 shrink-0 rounded-full border border-[var(--border)] transition', c.granted ? 'bg-accent' : 'bg-surface-2')}
                >
                  <span className={clsx('absolute top-0.5 h-[22px] w-[22px] rounded-full bg-[var(--paper)] transition-all', c.granted ? 'left-[22px]' : 'left-0.5')} />
                </button>
              )}
            </div>
          );
        })}
      </List>
      {mine.some((c) => s.purposes.find((p) => p.key === c.purposeKey)?.required) && (
        <p className="text-xs text-muted">
          {tr('To stop processing needed for your orders, raise an erasure request.', 'ऑर्डर हेतु ज़रूरी प्रसंस्करण रोकने के लिए मिटाने का अनुरोध करें।')}
        </p>
      )}
    </>
  );
}
