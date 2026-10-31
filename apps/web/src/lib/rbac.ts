import { ROLE_HOME, type Role } from '@float/shared';

export type NavItem = { href: string; labelKey: string; icon: string };

/** Left-rail items per role (plan §7). */
export const NAV: Record<Role, NavItem[]> = {
  SUPER_ADMIN: [
    { href: '/app/platform', labelKey: 'overview', icon: 'layout' },
    { href: '/app/platform/tenants', labelKey: 'tenants', icon: 'building' },
  ],
  ADMIN: [
    { href: '/app/admin', labelKey: 'overview', icon: 'layout' },
    { href: '/app/admin/users', labelKey: 'users', icon: 'users' },
  ],
  CXO: [
    { href: '/app/cxo', labelKey: 'overview', icon: 'layout' },
    { href: '/app/cxo/consents', labelKey: 'consents', icon: 'check' },
    { href: '/app/cxo/requests', labelKey: 'requests', icon: 'inbox' },
    { href: '/app/cxo/breaches', labelKey: 'breaches', icon: 'alert' },
  ],
  GRIEVANCE_OFFICER: [
    { href: '/app/dpo', labelKey: 'overview', icon: 'layout' },
    { href: '/app/dpo/requests', labelKey: 'requests', icon: 'inbox' },
    { href: '/app/dpo/consents', labelKey: 'ledger', icon: 'check' },
    { href: '/app/dpo/breaches', labelKey: 'breaches', icon: 'alert' },
  ],
};

export const homeFor = (role: Role) => ROLE_HOME[role];

/** Which role area a pathname belongs to, or null for shared paths. */
export function areaRole(pathname: string): Role | null {
  if (pathname.startsWith('/app/platform')) return 'SUPER_ADMIN';
  if (pathname.startsWith('/app/admin')) return 'ADMIN';
  if (pathname.startsWith('/app/cxo')) return 'CXO';
  if (pathname.startsWith('/app/dpo')) return 'GRIEVANCE_OFFICER';
  return null;
}
