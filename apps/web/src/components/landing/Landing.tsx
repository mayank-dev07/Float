'use client';

import AOS from 'aos';
import 'aos/dist/aos.css';
import {
  BookOpenCheck, ClipboardList, FileClock, Globe2, Inbox, Network, ShieldAlert, UserCog,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { Logo } from '@/components/layout/Logo';
import { LinkButton } from '@/components/ui/Button';
import { Eyebrow, GlassCard } from '@/components/ui/Card';
import { LanguageSwitch } from '@/components/ui/LanguageSwitch';
import { SignInButton } from '@/components/ui/SignInButton';
import { NavShinyText } from '@/components/ui/NavShinyText';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { ScrollProgress } from './ScrollProgress';
import { Silk } from './Silk';

const FEATURES = [
  [Globe2, 'f1'], [BookOpenCheck, 'f2'], [UserCog, 'f3'], [Inbox, 'f4'],
  [Network, 'f5'], [ShieldAlert, 'f6'], [ClipboardList, 'f7'], [FileClock, 'f8'],
] as const;

/** Whole days from now to 13 May 2027 00:00 IST (= 12 May 18:30 UTC). */
function daysToDeadline() {
  const target = Date.UTC(2027, 4, 12, 18, 30);
  return Math.max(0, Math.ceil((target - Date.now()) / 86_400_000));
}

function Section({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-[1200px] scroll-mt-28 px-4 py-20 md:px-6">
      <div data-aos="fade-up" className="mb-10 max-w-2xl space-y-4">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="font-display text-[clamp(28px,4vw,42px)] font-semibold leading-tight">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export function Landing() {
  const t = useTranslations('landing');
  const tc = useTranslations('common');
  const tk = useTranslations('kpi');
  const ta = useTranslations('auth');
  const [days, setDays] = useState<number | null>(null);
  const featuresRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    AOS.init({ once: false, mirror: true, duration: 800, disable: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches });
    try {
      if (localStorage.getItem('float_theme') === 'light') document.documentElement.setAttribute('data-theme', 'light');
    } catch {}
    setDays(daysToDeadline());
  }, []);

  // Feature cards reveal 1→8 scrolling down and 8→1 scrolling up, replaying every time.
  useEffect(() => {
    const grid = featuresRef.current;
    if (!grid || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cards = Array.from(grid.children) as HTMLElement[];
    grid.classList.add('feat-armed');
    let lastY = window.scrollY;
    let down = true;
    const onScroll = () => {
      const y = window.scrollY;
      if (y !== lastY) down = y > lastY;
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const STEP = 130;
    const io = new IntersectionObserver(
      (entries) => {
        const idx = (el: Element) => cards.indexOf(el as HTMLElement);
        const ins = entries.filter((e) => e.isIntersecting).sort((a, b) => (down ? idx(a.target) - idx(b.target) : idx(b.target) - idx(a.target)));
        ins.forEach((e, rank) => {
          const el = e.target as HTMLElement;
          el.style.transitionDelay = `${rank * STEP}ms`;
          el.classList.add('feat-in');
        });
        entries.filter((e) => !e.isIntersecting).forEach((e) => {
          const el = e.target as HTMLElement;
          el.style.transitionDelay = '0ms';
          el.classList.remove('feat-in');
        });
      },
      { threshold: 0.2 },
    );
    cards.forEach((c) => io.observe(c));
    return () => {
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
      grid.classList.remove('feat-armed');
      cards.forEach((c) => { c.classList.remove('feat-in'); c.style.transitionDelay = ''; });
    };
  }, []);

  return (
    <div className="isolate overflow-x-clip">
      <Silk className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />
      <ScrollProgress />
      <header className="glass sticky top-4 z-40 mx-auto mt-4 flex w-[calc(100%-2rem)] max-w-[1200px] items-center gap-4 rounded-full px-4 py-2">
        <Logo />
        <nav className="ml-4 hidden gap-5 text-sm text-text-2 lg:flex">
          <a href="#why" className="nav-shimmer hover:text-paper"><NavShinyText text={t('navWhy')} /></a>
          <a href="#features" className="nav-shimmer hover:text-paper"><NavShinyText text={t('navFeatures')} /></a>
          <a href="#how" className="nav-shimmer hover:text-paper"><NavShinyText text={t('navHow')} /></a>
          <a href="#timeline" className="nav-shimmer hover:text-paper"><NavShinyText text={t('navTimeline')} /></a>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <LanguageSwitch />
          <span className="hidden sm:inline-flex"><SignInButton label={ta('signIn')} /></span>
        </div>
      </header>

      <section className="relative -mt-[78px] overflow-hidden pt-[78px]">
        <div className="relative mx-auto grid max-w-[1200px] gap-12 px-4 pb-28 pt-24 md:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-6">
            <Eyebrow>{t('heroEyebrow')}</Eyebrow>
            <h1 className="font-display text-[clamp(38px,6vw,72px)] font-semibold leading-[1.05]">
              FLOAT PRIVACY
            </h1>
            <p className="font-display text-[clamp(20px,2.6vw,30px)] italic text-accent">Data privacy management</p>
            <p className="max-w-xl text-lg text-text-2">{t('heroLede')}</p>
            <div className="flex flex-wrap gap-3">
              <LinkButton href="#how" size="lg" variant="secondary">{t('ctaSecondary')}</LinkButton>
            </div>
            <div className="inline-flex items-center gap-3 rounded-full border border-[var(--accent-line)] bg-accent-soft px-6 py-2.5 leading-none">
              <span className="font-display text-3xl font-semibold text-accent tabular-nums" data-testid="countdown">{days ?? '—'}</span>
              <span className="text-sm text-text-2">{t('countdown')}</span>
            </div>
          </div>

          <GlassCard panel className="space-y-4 p-7" data-aos="fade-up">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl">{t('previewTitle')}</h2>
              <span className="rounded-full border border-[var(--border)] px-3 py-1 text-xs text-muted">{tc('sampleData')}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[['552', tk('activeConsents')], ['87%', tk('slaMetPct')], ['4', tk('overdue')], ['70h', tk('openBreaches')]].map(([v, l], i) => (
                <div key={l} className={i === 0 ? 'rounded-[var(--radius-inner)] border border-[var(--accent-line)] bg-accent-soft p-4' : 'rounded-[var(--radius-inner)] bg-surface-2 p-4'}>
                  <p className="text-xs text-text-2">{l}</p>
                  <p className={`font-display text-3xl ${i === 0 ? 'text-accent' : ''}`}>{v}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </section>

      <Section id="why" eyebrow={t('whyEyebrow')} title={t('whyTitle')}>
        <div className="grid gap-4 md:grid-cols-3">
          {[['penaltyValue', 'penalty'], ['breachValue', 'breach'], ['deadlineValue', 'deadline']].map(([v, l], i) => (
            <GlassCard key={l} data-aos="fade-up" data-aos-delay={i * 100}>
              <p className="font-display text-5xl font-semibold text-accent">{t(v as never)}</p>
              <p className="mt-2 text-sm text-text-2">{t(l as never)}</p>
            </GlassCard>
          ))}
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {(['without', 'with'] as const).map((k) => (
            <GlassCard key={k} data-aos="fade-up" className={k === 'with' ? 'border-[var(--accent-line)] bg-accent-soft' : ''}>
              <h3 className="mb-3 font-display text-xl">{t(k)}</h3>
              <ul className="space-y-2 text-sm text-text-2">
                {[1, 2, 3].map((n) => (
                  <li key={n}>— {t(`${k}${n}` as never)}</li>
                ))}
              </ul>
            </GlassCard>
          ))}
        </div>
      </Section>

      <Section id="features" eyebrow={t('featuresEyebrow')} title={t('featuresTitle')}>
        <div ref={featuresRef} className="feat-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(([Icon, k]) => (
            <GlassCard key={k}>
              <Icon className="mb-4 h-6 w-6 text-accent" strokeWidth={1.6} aria-hidden />
              <h3 className="font-display text-lg">{t(`${k}t` as never)}</h3>
              <p className="mt-2 text-sm text-text-2">{t(`${k}d` as never)}</p>
            </GlassCard>
          ))}
        </div>
      </Section>

      <Section id="how" eyebrow={t('howEyebrow')} title={t('howTitle')}>
        <ol className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <GlassCard key={n} data-aos="fade-up" data-aos-delay={n * 80}>
              <span className="font-display text-4xl text-accent">0{n}</span>
              <h3 className="mt-3 font-display text-lg">{t(`s${n}t` as never)}</h3>
              <p className="mt-2 text-sm text-text-2">{t(`s${n}d` as never)}</p>
            </GlassCard>
          ))}
        </ol>
      </Section>

      <Section id="timeline" eyebrow={t('timelineEyebrow')} title={t('timelineTitle')}>
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <GlassCard key={n} data-aos="fade-up" data-aos-delay={n * 80} className={n === 3 ? 'border-[var(--accent-line)] bg-accent-soft' : ''}>
              <p className={`font-display text-2xl ${n === 3 ? 'text-accent' : ''}`}>{t(`t${n}` as never)}</p>
              <p className="mt-2 text-sm text-text-2">{t(`t${n}d` as never)}</p>
            </GlassCard>
          ))}
        </div>
      </Section>

      <section id="cta" className="mx-auto max-w-[1200px] px-4 pb-20 md:px-6">
        <GlassCard panel data-aos="fade-up" className="space-y-4 p-10 text-center">
          <h2 className="font-display text-[clamp(28px,4vw,40px)] font-semibold">{t('ctaTitle')}</h2>
          <p className="mx-auto max-w-xl text-text-2">{t('ctaText')}</p>
          <SignInButton label={ta('signIn')} large />
        </GlassCard>
      </section>

      <footer className="border-t border-[var(--line)] px-4 py-8 text-center text-xs text-muted">{t('footer')}</footer>
    </div>
  );
}
