import clsx from 'clsx';
import { useId } from 'react';

const control =
  'h-11 w-full rounded-full border border-[var(--border)] bg-surface-2 px-5 text-sm placeholder:text-muted focus:border-[var(--accent-line)]';

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: (id: string) => React.ReactNode;
}) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-xs font-semibold text-text-2">
        {label}
      </label>
      {children(id)}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs text-[var(--danger)]">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({ className, ...rest }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...rest} className={clsx(control, className)} />;
}

export function Select({ className, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...rest} className={clsx(control, 'bg-[var(--ink)]', className)} />;
}

export function Textarea({ className, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...rest}
      className={clsx(
        'min-h-28 w-full rounded-[var(--radius-inner)] border border-[var(--border)] bg-surface-2 p-4 text-sm placeholder:text-muted focus:border-[var(--accent-line)]',
        className,
      )}
    />
  );
}
