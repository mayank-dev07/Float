/**
 * Demo data used while NEXT_PUBLIC_USE_MOCKS=1 (no backend running).
 * Shapes mirror the planned API responses so screens switch to the real API unchanged.
 * Everything is derived from a fixed seed so renders are stable.
 */
import type { Channel, RequestStatus, RequestType, Role } from '@float/shared';

const DAY = 86_400_000;
const ago = (d: number) => new Date(Date.now() - d * DAY).toISOString();
const ahead = (d: number) => new Date(Date.now() + d * DAY).toISOString();

export const DEMO_USERS: Record<string, { name: string; role: Role; tenant: boolean }> = {
  // SUPER_ADMIN is the Data Principal portal login.
  'super@float.local': { name: 'Riya Singh', role: 'SUPER_ADMIN', tenant: true },
  'admin@acme.test': { name: 'Arjun Mehta', role: 'ADMIN', tenant: true },
  'cxo@acme.test': { name: 'Neha Kapoor', role: 'CXO', tenant: true },
  'dpo@acme.test': { name: 'Priya Sharma', role: 'GRIEVANCE_OFFICER', tenant: true },
};

const NAMES = [
  'Riya Singh', 'Aarav Patel', 'Ananya Iyer', 'Vihaan Gupta', 'Diya Nair', 'Kabir Malhotra', 'Isha Reddy', 'Rohan Das',
  'Meera Joshi', 'Aditya Rao', 'Sneha Pillai', 'Karan Bose', 'Tanvi Kulkarni', 'Arnav Shah', 'Pooja Menon', 'Dev Chopra',
];
const maskName = (n: string) => n;
const maskEmail = (n: string) => `${n[0].toLowerCase()}***@example.com`;

const TYPES: RequestType[] = ['ACCESS', 'ERASURE', 'CORRECTION', 'GRIEVANCE', 'UPDATING', 'NOMINATION', 'COMPLETION', 'ACCESS'];
const STATUS_PLAN: RequestStatus[] = [
  'NEW', 'IN_PROGRESS', 'AWAITING_SYSTEMS', 'COMPLETED', 'NEW', 'IN_PROGRESS', 'COMPLETED', 'REJECTED',
  'AWAITING_SYSTEMS', 'NEW', 'IN_PROGRESS', 'COMPLETED', 'NEW', 'IN_PROGRESS',
];
// received N days ago — the first four exceed the 30-day SLA (overdue)
const RECEIVED_DAYS = [38, 35, 33, 31, 27, 24, 21, 19, 15, 12, 9, 6, 3, 1];

export interface MockRequest {
  id: string;
  code: string;
  type: RequestType;
  status: RequestStatus;
  channel: Channel;
  principalName: string;
  principalEmail: string;
  principalEmailMasked: string;
  receivedAt: string;
  dueAt: string;
  assignee: string | null;
}

export const REQUESTS: MockRequest[] = RECEIVED_DAYS.map((d, i) => {
  const name = NAMES[i % NAMES.length];
  const closed = STATUS_PLAN[i] === 'COMPLETED' || STATUS_PLAN[i] === 'REJECTED';
  return {
    id: `req-${i + 1}`,
    code: `REQ-acme-${String(100 + i).padStart(6, '0')}`,
    type: TYPES[i % TYPES.length],
    status: STATUS_PLAN[i],
    channel: i % 3 === 0 ? 'PORTAL' : i % 3 === 1 ? 'API' : 'WIDGET',
    principalName: maskName(name),
    principalEmail: `${name.split(' ')[0].toLowerCase()}@example.com`,
    principalEmailMasked: maskEmail(name),
    receivedAt: ago(d),
    dueAt: closed ? ago(d - 12) : ahead(30 - d),
    assignee: i % 3 === 2 ? null : i % 2 ? 'Priya Sharma' : 'Rahul Verma',
  };
});

const PURPOSES = [
  { key: 'order_fulfilment', name: 'Order fulfilment', granted: 188, withdrawn: 0 },
  { key: 'marketing', name: 'Marketing', granted: 121, withdrawn: 34 },
  { key: 'analytics', name: 'Analytics', granted: 146, withdrawn: 21 },
  { key: 'personalisation', name: 'Personalisation', granted: 97, withdrawn: 18 },
];

export const LEDGER = Array.from({ length: 18 }, (_, i) => {
  const name = NAMES[(i * 5) % NAMES.length];
  const p = PURPOSES[(i % 3) + 1];
  return {
    id: `ev-${i + 1}`,
    principalName: name,
    principalMasked: maskEmail(name),
    purpose: p.name,
    action: i % 6 === 2 ? 'WITHDRAWN' : 'GRANTED',
    channel: (['WIDGET', 'PORTAL', 'API'] as Channel[])[i % 3],
    noticeVersion: 'v1',
    createdAt: ago(i * 0.7),
  };
});

export const BREACH = {
  id: 'br-1',
  code: 'BR-acme-0002',
  title: 'Misconfigured storage bucket exposed order invoices',
  status: 'OPEN',
  principalsAffected: 1240,
  dataCategories: ['name', 'address', 'order details'],
  discoveredAt: new Date(Date.now() - 30 * 3_600_000).toISOString(),
  boardDueAt: new Date(Date.now() + 42 * 3_600_000).toISOString(),
};

const weeks = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    week: `W${i + 1}`,
    received: 6 + ((i * 7) % 9),
    closed: 4 + ((i * 5) % 8),
    withdrawals: 3 + ((i * 3) % 6),
  }));

const BY_TYPE = ['ACCESS', 'ERASURE', 'CORRECTION', 'GRIEVANCE', 'UPDATING', 'NOMINATION'].map((type, i) => ({
  type,
  count: [14, 9, 7, 5, 4, 2][i],
}));

function kpis() {
  const open = REQUESTS.filter((r) => !['COMPLETED', 'REJECTED'].includes(r.status));
  return {
    activeConsents: 552,
    withdrawals: 73,
    requestsReceived: 41,
    requestsClosed: 15,
    requestsPending: open.length,
    slaMetPct: 87,
    overdue: open.filter((r) => new Date(r.dueAt) < new Date()).length,
    openBreaches: 1,
    avgCloseDays: 11.4,
  };
}

/** Path → payload router standing in for the API. */
export function mockGet(path: string): unknown {
  const [pure] = path.split('?');
  if (pure === '/reports/kpis') return kpis();
  if (pure === '/reports/trends') return weeks(12);
  if (pure === '/reports/breakdown')
    return { consentsByPurpose: PURPOSES, requestsByType: BY_TYPE, channels: [{ name: 'WIDGET', value: 46 }, { name: 'PORTAL', value: 31 }, { name: 'API', value: 18 }, { name: 'DASHBOARD', value: 5 }] };
  if (pure === '/requests') return { data: REQUESTS, page: 1, pageSize: 20, total: REQUESTS.length };
  if (pure.startsWith('/requests/')) return REQUESTS.find((r) => r.id === pure.split('/')[2]) ?? null;
  if (pure === '/consents') return { data: LEDGER, page: 1, pageSize: 20, total: LEDGER.length };
  if (pure === '/breaches') return { data: [BREACH], page: 1, pageSize: 20, total: 1 };
  if (pure === '/platform/stats')
    return { tenantsActive: 2, tenantsSuspended: 0, principals: 220, consentEvents30d: 612, requests30d: 41, webhookSuccessPct: 98 };
  if (pure === '/platform/tenants')
    return {
      data: [
        { id: 't1', name: 'Acme Retail Pvt Ltd', slug: 'acme', plan: 'growth', status: 'ACTIVE', users: 4, createdAt: ago(120) },
        { id: 't2', name: 'Zenith Health Clinics', slug: 'zenith', plan: 'starter', status: 'ACTIVE', users: 1, createdAt: ago(60) },
      ],
    };
  if (pure === '/users')
    return {
      data: [
        { id: 'u1', name: 'Arjun Mehta', email: 'admin@acme.test', role: 'ADMIN', status: 'ACTIVE', lastLoginAt: ago(0.1) },
        { id: 'u2', name: 'Neha Kapoor', email: 'cxo@acme.test', role: 'CXO', status: 'ACTIVE', lastLoginAt: ago(1) },
        { id: 'u3', name: 'Priya Sharma', email: 'dpo@acme.test', role: 'GRIEVANCE_OFFICER', status: 'ACTIVE', lastLoginAt: ago(0.2) },
        { id: 'u4', name: 'Rahul Verma', email: 'dpo2@acme.test', role: 'GRIEVANCE_OFFICER', status: 'ACTIVE', lastLoginAt: ago(3) },
      ],
    };
  if (pure === '/admin/overview')
    return {
      usersByRole: { ADMIN: 1, CXO: 1, GRIEVANCE_OFFICER: 2 },
      activePurposes: 4,
      publishedNotices: { en: 4, hi: 4 },
      missingHindi: 0,
      apiKeys: 2,
      webhookHealthPct: 98,
      checklist: { purpose: true, notices: true, systems: true, apiKey: true, webhook: true, embed: false },
    };
  if (pure === '/reports/risks')
    return [
      { id: 'overdue', count: 4 },
      { id: 'unassigned', count: 3 },
      { id: 'noRetention', count: 0 },
      { id: 'missingHindi', count: 1 },
      { id: 'webhookHealth', count: 0 },
    ];
  return null;
}
