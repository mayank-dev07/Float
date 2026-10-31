'use client';

import clsx from 'clsx';

export function SegmentedControl<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-full border border-[var(--border)] bg-surface p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={clsx(
              'h-9 rounded-full border px-4 text-sm font-semibold transition',
              active ? 'border-[var(--accent-line)] bg-accent-soft text-accent' : 'border-transparent text-text-2 hover:text-paper',
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
