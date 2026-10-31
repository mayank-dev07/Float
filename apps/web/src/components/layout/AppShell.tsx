'use client';

import clsx from 'clsx';
import { AlertTriangle, Building2, CheckSquare, Inbox, LayoutDashboard, LogOut, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { logout, useMe } from '@/lib/auth';
import { areaRole, homeFor, NAV } from '@/lib/rbac';
import { LanguageSwitch } from '@/components/ui/LanguageSwitch';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { IconButton } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Card';
import { Logo } from './Logo';

const ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  layout: LayoutDashboard,
  building: Building2,
  users: Users,
  check: CheckSquare,
  inbox: Inbox,
  alert: AlertTriangle,
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations();
  const { data: me, isLoading } = useMe();
  const pathname = usePathname();
  const router = useRouter();
  const qc = useQueryClient();

  // Session gate + role gate: wrong role bounces to that role's home.
  useEffect(() => {
    if (isLoading) return;
    if (!me) {
      router.replace('/login');
      return;
    }
    const area = areaRole(pathname);
    if (pathname === '/app' || (area && area !== me.role)) router.replace(homeFor(me.role));
  }, [me, isLoading, pathname, router]);

  if (isLoading || !me) {
    return (
      <div className="mx-auto max-w-[1440px] p-4 md:p-6">
        <Skeleton className="h-16" />
      </div>
    );
  }

  const items = NAV[me.role];
  const doLogout = async () => {
    await logout();
    qc.clear();
    router.replace('/login');
  };

  return (
    <div className="relative min-h-screen">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full bg-[rgba(198,161,91,.07)] blur-[120px]" />
        <div className="absolute -bottom-48 -left-40 h-[520px] w-[520px] rounded-full bg-[rgba(198,161,91,.04)] blur-[120px]" />
      </div>

      <div className="mx-auto max-w-[1440px] px-4 pt-4 md:px-6">
        <header className="glass sticky top-4 z-30 flex items-center gap-3 rounded-full px-4 py-2">
          <Logo href="/app" />
          {me.tenant && (
            <span className="hidden rounded-full border border-[var(--border)] bg-surface-2 px-3 py-1 text-xs text-text-2 sm:inline">
              {me.tenant.name}
            </span>
          )}
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden text-xs text-text-2 md:inline">{t(`role.${me.role}`)}</span>
            <ThemeToggle />
            <LanguageSwitch />
            <IconButton aria-label={t('common.signOut')} onClick={doLogout}>
              <LogOut className="h-4 w-4" strokeWidth={1.6} />
            </IconButton>
          </div>
        </header>

        <div className="mt-5 flex flex-col gap-5 md:flex-row">
          <nav
            aria-label={t('nav.main')}
            className="glass flex shrink-0 gap-2 overflow-x-auto rounded-full p-2 md:sticky md:top-24 md:h-fit md:flex-col md:overflow-visible"
          >
            {items.map((it) => {
              const Icon = ICONS[it.icon] ?? LayoutDashboard;
              const active = it.href === pathname || (it.href !== homeFor(me.role) && pathname.startsWith(it.href));
              const label = t(`nav.${it.labelKey}`);
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  title={label}
                  aria-label={label}
                  aria-current={active ? 'page' : undefined}
                  className={clsx(
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition',
                    active ? 'bg-accent text-ink' : 'text-text-2 hover:bg-surface-2 hover:text-paper',
                  )}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.6} />
                </Link>
              );
            })}
          </nav>

          <main className="flex min-w-0 flex-1 flex-col gap-[22px] pb-12">{children}</main>
        </div>
      </div>
    </div>
  );
}
