import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5" aria-label="Float">
      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--accent-line)] text-accent">
        <ShieldCheck className="h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden />
      </span>
      <span className="font-display text-xl font-semibold tracking-tight">Float</span>
    </Link>
  );
}
