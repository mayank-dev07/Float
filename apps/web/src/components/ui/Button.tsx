import clsx from 'clsx';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger-outline';
type Size = 'md' | 'lg';

const variants: Record<Variant, string> = {
  primary: 'bg-accent text-ink hover:brightness-110',
  secondary: 'bg-surface-2 border border-[var(--border)] hover:bg-[var(--surface-hover)]',
  ghost: 'hover:bg-surface-2',
  'danger-outline': 'border border-[var(--danger)] text-[var(--danger)] hover:bg-[rgba(220,60,60,.1)]',
};
const sizes: Record<Size, string> = { md: 'h-11 px-5 text-sm', lg: 'h-[52px] px-7 text-base' };

type Common = { variant?: Variant; size?: Size; loading?: boolean; className?: string };

export function buttonClass({ variant = 'primary', size = 'md', className }: Common) {
  return clsx(
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition disabled:opacity-50 disabled:pointer-events-none',
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button({
  variant,
  size,
  loading,
  className,
  children,
  disabled,
  ...rest
}: Common & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...rest} disabled={disabled || loading} className={buttonClass({ variant, size, className })}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function LinkButton({
  variant,
  size,
  className,
  ...rest
}: Common & React.ComponentProps<typeof Link>) {
  return <Link {...rest} className={buttonClass({ variant, size, className })} />;
}

export function IconButton({
  'aria-label': label,
  className,
  ...rest
}: { 'aria-label': string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      aria-label={label}
      {...rest}
      className={clsx(
        'inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-surface-2 transition hover:bg-[var(--surface-hover)]',
        className,
      )}
    />
  );
}
