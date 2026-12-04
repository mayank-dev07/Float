import { ROLE_HOME, type Role } from '@float/shared';

export type NavItem = { href: string; en: string; hi: string; icon: string };

const item = (href: string, en: string, hi: string, icon: string): NavItem => ({ href, en, hi, icon });

/** Sidebar items per role. SUPER_ADMIN is the Data Principal portal. */
export const NAV: Record<Role, NavItem[]> = {
  SUPER_ADMIN: [
    item('/app/platform', 'My consents', 'मेरी सहमतियाँ', 'check'),
    item('/app/platform/notices', 'Notices & purposes', 'सूचनाएँ और उद्देश्य', 'file'),
    item('/app/platform/requests', 'My requests', 'मेरे अनुरोध', 'inbox'),
    item('/app/platform/nomination', 'Nomination', 'नामांकन', 'nominee'),
  ],
  ADMIN: [
    item('/app/admin', 'Dashboard', 'डैशबोर्ड', 'layout'),
    item('/app/admin/users', 'Access control', 'पहुँच नियंत्रण', 'users'),
    item('/app/admin/notices', 'Notice versions', 'सूचना संस्करण', 'file'),
    item('/app/admin/languages', 'Languages', 'भाषाएँ', 'languages'),
    item('/app/admin/audit', 'Audit trail', 'ऑडिट ट्रेल', 'history'),
  ],
  CXO: [
    item('/app/cxo', 'Dashboard', 'डैशबोर्ड', 'layout'),
    item('/app/cxo/requests', 'SLA tracker', 'SLA ट्रैकर', 'inbox'),
    item('/app/cxo/notices', 'Notice distribution', 'सूचना वितरण', 'file'),
    item('/app/cxo/consents', 'Consent ledger', 'सहमति बही', 'check'),
    item('/app/cxo/breaches', 'Breaches', 'उल्लंघन', 'alert'),
    item('/app/cxo/reports', 'Reports', 'रिपोर्ट', 'report'),
  ],
  GRIEVANCE_OFFICER: [
    item('/app/dpo', 'Dashboard', 'डैशबोर्ड', 'layout'),
    item('/app/dpo/requests', 'Ticket queue', 'टिकट कतार', 'inbox'),
    item('/app/dpo/verification', 'Verification', 'सत्यापन', 'verify'),
    item('/app/dpo/consents', 'Consent ledger', 'सहमति बही', 'check'),
    item('/app/dpo/breaches', 'Breaches', 'उल्लंघन', 'alert'),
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
