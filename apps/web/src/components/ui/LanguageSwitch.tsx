'use client';

import clsx from 'clsx';
import { useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';

export function LanguageSwitch() {
  const locale = useLocale();
  const router = useRouter();

  const set = (l: 'en' | 'hi') => {
    document.cookie = `NEXT_LOCALE=${l}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };

  return (
    <div role="group" aria-label="Language" className="inline-flex rounded-full border border-[var(--border)] bg-surface-2 p-0.5">
      {(
        [
          ['en', 'EN'],
          ['hi', 'हिं'],
        ] as const
      ).map(([l, label]) => (
        <button
          key={l}
          onClick={() => set(l)}
          aria-pressed={locale === l}
          className={clsx(
            'h-9 min-w-10 rounded-full px-3 text-xs font-semibold transition',
            locale === l ? 'bg-accent text-ink' : 'text-text-2 hover:text-paper',
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
