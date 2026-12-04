'use client';

import clsx from 'clsx';
import {
  AlertTriangle, Bell, CheckSquare, FileDown, FileText, History, Inbox, Languages, LayoutDashboard, LogOut, PanelLeft,
  ShieldCheck, UserPlus, Users,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { logout, useMe } from '@/lib/auth';
import { areaRole, homeFor, NAV } from '@/lib/rbac';
import { isOverdue, useStore, useTr } from '@/lib/store';
import { LanguageSwitch } from '@/components/ui/LanguageSwitch';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { IconButton } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toast';
import { Logo } from './Logo';

const ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  layout: LayoutDashboard,
  users: Users,
  check: CheckSquare,
  inbox: Inbox,
  alert: AlertTriangle,
  file: FileText,
  languages: Languages,
  history: History,
  report: FileDown,
  verify: ShieldCheck,
  nominee: UserPlus,
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations();
  const tr = useTr();
  const toast = useToast();
  const store = useStore();
  const { data: me, isLoading } = useMe();
  const pathname = usePathname();
  const router = useRouter();
  const qc = useQueryClient();
  const [collapsed, setCollapsed] = useState(false);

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
  const initials = me.name.split(' ').map((p) => p[0]).join('').slice(0, 2);
  const breached = store?.requests.filter(isOverdue).length ?? 0;
  const doLogout = async () => {
    await logout();
    qc.clear();
    router.replace('/login');
  };
  const notify = () =>
    toast(
      me.role === 'SUPER_ADMIN' || !breached
        ? tr('No new notifications', 'कोई नई सूचना नहीं')
        : tr(`${breached} requests have breached their SLA`, `${breached} अनुरोध SLA पार कर चुके हैं`),
    );

  const label = clsx(collapsed && 'md:hidden');
  const navClass = 'flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition';

  return (
    <div className="min-h-screen md:flex">
      <aside
        className={clsx(
          'flex flex-col gap-4 border-b border-[var(--line)] p-3 md:sticky md:top-0 md:h-screen md:shrink-0 md:border-b-0 md:border-r print:hidden',
          collapsed ? 'md:w-[76px]' : 'md:w-60',
        )}
      >
        <div className="px-1 py-2">
          {collapsed ? <ShieldCheck className="mx-auto hidden h-6 w-6 text-accent md:block" aria-label="Float" /> : null}
          <div className={label}>
            <Logo href="/app" />
          </div>
        </div>

        <div className="glass flex items-center gap-3 rounded-xl p-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-ink">{initials}</span>
          <span className={clsx('min-w-0', label)}>
            <span className="block truncate text-sm font-semibold">{me.name}</span>
            <span className="block truncate text-xs text-muted">{t(`role.${me.role}`)}</span>
          </span>
        </div>

        <nav aria-label={t('nav.main')} className="flex gap-1 overflow-x-auto md:min-h-0 md:flex-1 md:flex-col md:overflow-y-auto">
          {items.map((it) => {
            const Icon = ICONS[it.icon] ?? LayoutDashboard;
            const active = it.href === pathname || (it.href !== homeFor(me.role) && pathname.startsWith(it.href));
            const text = tr(it.en, it.hi);
            return (
              <Link
                key={it.href}
                href={it.href}
                title={text}
                aria-current={active ? 'page' : undefined}
                className={clsx(navClass, active ? 'bg-accent-soft text-accent' : 'text-text-2 hover:bg-surface-2 hover:text-paper')}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                <span className={clsx('whitespace-nowrap', label)}>{text}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex gap-1 md:flex-col">
          <button type="button" title={t('common.signOut')} onClick={doLogout} className={clsx(navClass, 'text-[var(--danger)] hover:bg-surface-2')}>
            <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.8} />
            <span className={label}>{t('common.signOut')}</span>
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-[var(--line)] bg-[var(--ink)] px-4 py-2 md:px-6 print:hidden">
          <button type="button" aria-label={tr('Toggle sidebar', 'साइडबार टॉगल करें')} onClick={() => setCollapsed(!collapsed)} className="hidden rounded-lg p-2 text-text-2 hover:bg-surface-2 md:block">
            <PanelLeft className="h-5 w-5" strokeWidth={1.6} />
          </button>
          {me.tenant && <span className="truncate text-sm text-text-2">{me.tenant.name}</span>}
          <div className="ml-auto flex items-center gap-2">
            <IconButton aria-label={tr('Notifications', 'सूचनाएँ')} onClick={notify}>
              <Bell className="h-[18px] w-[18px]" strokeWidth={1.6} />
            </IconButton>
            <LanguageSwitch />
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto flex max-w-[1280px] flex-col gap-5 p-4 pb-12 md:p-6">{store ? children : <Skeleton className="h-64" />}</main>
      </div>
    </div>
  );
}
