'use client';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Logo } from '@/components/layout/Logo';
import { Button } from '@/components/ui/Button';
import { Eyebrow, GlassCard } from '@/components/ui/Card';
import { Field, Input } from '@/components/ui/Form';
import { LanguageSwitch } from '@/components/ui/LanguageSwitch';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { DEMO_PASSWORD, login } from '@/lib/auth';
import { USE_MOCKS } from '@/lib/api';

const DEMOS = ['super@float.local', 'admin@acme.test', 'cxo@acme.test', 'dpo@acme.test'];

export default function LoginPage() {
  const t = useTranslations('auth');
  const router = useRouter();
  const qc = useQueryClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(false);
    try {
      await login(email, password);
      await qc.invalidateQueries({ queryKey: ['me'] });
      router.replace('/app');
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-10">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-[rgba(198,161,91,.07)] blur-[120px]" />
      <div className="absolute right-4 top-4 flex items-center gap-2">
        <ThemeToggle />
        <LanguageSwitch />
      </div>
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <Logo />
        </div>
        <GlassCard panel className="space-y-6 p-8">
          <div className="space-y-3">
            <Eyebrow>{t('eyebrow')}</Eyebrow>
            <h1 className="font-display text-4xl font-semibold">{t('signIn')}</h1>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <Field label={t('email')}>
              {(id) => <Input id={id} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />}
            </Field>
            <Field label={t('password')} error={error ? t('invalid') : undefined}>
              {(id) => (
                <Input id={id} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              )}
            </Field>
            <Button type="submit" size="lg" loading={busy} className="w-full">
              {t('submit')}
            </Button>
          </form>
        </GlassCard>

        {process.env.NODE_ENV !== 'production' && (
          <GlassCard className="space-y-3 p-5">
            <p className="text-xs font-semibold text-text-2">{t('demo')}</p>
            <div className="flex flex-wrap gap-2">
              {DEMOS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setEmail(d);
                    setPassword(DEMO_PASSWORD);
                  }}
                  className="rounded-full border border-[var(--border)] bg-surface-2 px-3 py-1.5 text-xs hover:bg-[var(--surface-hover)]"
                >
                  {d}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted">{t('demoHint')}{USE_MOCKS ? ' · mock mode' : ''}</p>
          </GlassCard>
        )}

        <p className="text-center text-sm">
          <Link href="/" className="text-text-2 hover:text-accent">
            ← {t('back')}
          </Link>
        </p>
      </div>
    </div>
  );
}
