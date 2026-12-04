'use client';

/**
 * Interactive demo data for the four role dashboards. One store, persisted in
 * localStorage, so an action in one role shows up in the others. Dummy data only.
 */
import { useSyncExternalStore } from 'react';
import { useLocale } from 'next-intl';

/** Inline bilingual text: const tr = useTr(); tr('Users', 'उपयोगकर्ता') */
export function useTr() {
  const hi = useLocale() === 'hi';
  return (en: string, hindi: string) => (hi ? hindi : en);
}

/** The 22 languages of the Eighth Schedule, plus English. */
export const LANGUAGES: [string, string][] = [
  ['en', 'English'], ['as', 'অসমীয়া'], ['bn', 'বাংলা'], ['brx', 'बड़ो'], ['doi', 'डोगरी'], ['gu', 'ગુજરાતી'], ['hi', 'हिन्दी'],
  ['kn', 'ಕನ್ನಡ'], ['ks', 'कॉशुर'], ['kok', 'कोंकणी'], ['mai', 'मैथिली'], ['ml', 'മലയാളം'], ['mni', 'মৈতৈলোন্'], ['mr', 'मराठी'],
  ['ne', 'नेपाली'], ['or', 'ଓଡ଼ିଆ'], ['pa', 'ਪੰਜਾਬੀ'], ['sa', 'संस्कृतम्'], ['sat', 'ᱥᱟᱱᱛᱟᱲᱤ'], ['sd', 'सिन्धी'], ['ta', 'தமிழ்'],
  ['te', 'తెలుగు'], ['ur', 'اردو'],
];

export type UserRole = 'ADMIN' | 'CXO' | 'GRIEVANCE_OFFICER' | 'DATA_PROCESSOR';
export interface User { id: string; name: string; email: string; role: UserRole; active: boolean; lastLoginAt: string | null }

export interface Notice {
  id: string;
  purposeKey: string;
  version: number;
  status: 'DRAFT' | 'PUBLISHED';
  publishedAt: string | null;
  /** language code → notice text */
  text: Record<string, string>;
}

export type Channel = 'WEB' | 'MOBILE' | 'SMS';
export const CHANNEL_NAMES: Record<Channel, string> = { WEB: 'Web', MOBILE: 'Mobile App', SMS: 'Offline / SMS' };

export interface Purpose { key: string; name: string; data: string; retention: string; required: boolean }
export interface Consent { id: string; principal: string; purposeKey: string; granted: boolean; at: string; channel: Channel; noticeVersion: number }

export type DsrType = 'ACCESS' | 'CORRECTION' | 'ERASURE' | 'NOMINATION' | 'GRIEVANCE';
export const DSR: Record<DsrType, { en: string; hi: string; section: string }> = {
  ACCESS: { en: 'Access / Summary of processing', hi: 'पहुँच / प्रसंस्करण का सार', section: '11' },
  CORRECTION: { en: 'Correction / Updating / Completion', hi: 'सुधार / अद्यतन / पूर्णता', section: '12' },
  ERASURE: { en: 'Erasure / Revocation of consent', hi: 'मिटाना / सहमति वापसी', section: '12 & 6(4)' },
  NOMINATION: { en: 'Nomination', hi: 'नामांकन', section: '14' },
  GRIEVANCE: { en: 'General grievance', hi: 'सामान्य शिकायत', section: '13' },
};

export type DsrStatus = 'NEW' | 'IN_PROGRESS' | 'AWAITING_SYSTEMS' | 'COMPLETED' | 'REJECTED';
export interface Message { from: 'OFFICER' | 'PRINCIPAL' | 'SYSTEM'; text: string; at: string }
export interface Request {
  id: string;
  code: string;
  type: DsrType;
  status: DsrStatus;
  principal: string;
  email: string;
  details: string;
  receivedAt: string;
  dueAt: string;
  closedAt: string | null;
  assignee: string | null;
  verified: string[];
  /** system id → last action executed */
  executed: Record<string, string>;
  messages: Message[];
}

export interface VerifyStep { id: string; label: string; required: boolean }
export interface System { id: string; name: string; kind: string }
export interface Audit { id: string; at: string; actor: string; category: 'SCHEMA' | 'ADMIN' | 'NOTICE' | 'CONSENT' | 'REQUEST'; event: string }
export interface Nominee { name: string; relation: string; email: string; phone: string; savedAt: string }

export interface State {
  users: User[];
  purposes: Purpose[];
  notices: Notice[];
  consents: Consent[];
  requests: Request[];
  verifySteps: VerifyStep[];
  systems: System[];
  audit: Audit[];
  nominee: Nominee | null;
}

/** The principal whose portal is shown after the portal login. */
export const PRINCIPAL = { name: 'Riya Singh', email: 'riya@example.com' };
export const OFFICER = 'Priya Sharma';

const DAY = 86_400_000;
const ago = (d: number) => new Date(Date.now() - d * DAY).toISOString();
const ahead = (d: number) => new Date(Date.now() + d * DAY).toISOString();
const now = () => new Date().toISOString();

export const maskEmail = (email: string) => `${email[0]}***@${email.split('@')[1]}`;
export const maskName = (name: string) => name.split(' ').map((p) => `${p[0]}***`).join(' ');
export const isOpen = (r: Request) => r.status !== 'COMPLETED' && r.status !== 'REJECTED';
export const isOverdue = (r: Request) => isOpen(r) && new Date(r.dueAt).getTime() < Date.now();

const NAMES = [
  'Riya Singh', 'Aarav Patel', 'Ananya Iyer', 'Vihaan Gupta', 'Diya Nair', 'Kabir Malhotra', 'Isha Reddy', 'Rohan Das',
  'Meera Joshi', 'Aditya Rao', 'Sneha Pillai', 'Karan Bose', 'Tanvi Kulkarni', 'Arnav Shah', 'Pooja Menon', 'Dev Chopra',
];
const emailFor = (name: string) => `${name.split(' ')[0].toLowerCase()}@example.com`;

const PURPOSES: Purpose[] = [
  { key: 'order', name: 'Order fulfilment', data: 'Name, address, phone, order history', retention: '8 years (tax records)', required: true },
  { key: 'marketing', name: 'Marketing', data: 'Email, phone, preferences', retention: 'Until withdrawn', required: false },
  { key: 'analytics', name: 'Analytics', data: 'Device, pages viewed, session data', retention: '14 months', required: false },
  { key: 'personalisation', name: 'Personalisation', data: 'Browsing and purchase history', retention: '2 years', required: false },
];

const EN: Record<string, string> = {
  order: 'We use your name, address, phone number and order history to deliver your orders, handle returns and keep the tax records the law requires.',
  marketing: 'With your consent we send you offers by email and SMS. You can withdraw at any time, as easily as you gave consent.',
  analytics: 'With your consent we measure how our website and app are used so we can fix problems and improve them.',
  personalisation: 'With your consent we use your browsing and purchase history to recommend products.',
};
const HI: Record<string, string> = {
  order: 'हम आपके ऑर्डर पहुँचाने, वापसी संभालने और कानूनन ज़रूरी कर रिकॉर्ड रखने के लिए आपका नाम, पता, फ़ोन नंबर और ऑर्डर इतिहास उपयोग करते हैं।',
  marketing: 'आपकी सहमति से हम आपको ईमेल और SMS द्वारा ऑफ़र भेजते हैं। आप कभी भी उतनी ही आसानी से सहमति वापस ले सकते हैं।',
  analytics: 'आपकी सहमति से हम देखते हैं कि हमारी वेबसाइट और ऐप कैसे उपयोग होते हैं, ताकि उन्हें बेहतर बना सकें।',
  personalisation: 'आपकी सहमति से हम उत्पाद सुझाने के लिए आपके ब्राउज़िंग और खरीद इतिहास का उपयोग करते हैं।',
};

function seed(): State {
  const notices: Notice[] = PURPOSES.flatMap((p, i) => [
    { id: `n-${p.key}-1`, purposeKey: p.key, version: 1, status: 'PUBLISHED' as const, publishedAt: ago(120 - i), text: { en: EN[p.key], hi: HI[p.key] } },
    ...(p.key === 'marketing'
      ? [
          { id: 'n-marketing-2', purposeKey: p.key, version: 2, status: 'PUBLISHED' as const, publishedAt: ago(20), text: { en: `${EN.marketing} We also send order-related offers on WhatsApp.`, hi: HI.marketing } },
          { id: 'n-marketing-3', purposeKey: p.key, version: 3, status: 'DRAFT' as const, publishedAt: null, text: { en: `${EN.marketing} Offers may include partner brands.` } as Record<string, string> },
        ]
      : []),
  ]);

  const consents: Consent[] = NAMES.flatMap((name, n) =>
    PURPOSES.map((p, i) => {
      const k = n * 4 + i;
      const granted = p.required || (n === 0 ? i !== 3 : k % 5 !== 2);
      return {
        id: `c-${k}`,
        principal: name,
        purposeKey: p.key,
        granted,
        at: ago((k * 7) % 83),
        channel: (['WEB', 'WEB', 'MOBILE', 'SMS', 'MOBILE'] as Channel[])[k % 5],
        noticeVersion: p.key === 'marketing' && k % 3 === 0 ? 2 : 1,
      };
    }),
  );

  const types: DsrType[] = ['ACCESS', 'ERASURE', 'CORRECTION', 'GRIEVANCE', 'ACCESS', 'NOMINATION', 'ERASURE', 'CORRECTION'];
  const statuses: DsrStatus[] = ['NEW', 'IN_PROGRESS', 'AWAITING_SYSTEMS', 'COMPLETED', 'NEW', 'IN_PROGRESS', 'COMPLETED', 'REJECTED'];
  const received = [38, 35, 33, 31, 28, 24, 21, 19, 15, 12, 9, 6, 3, 1];
  const details: Record<DsrType, string> = {
    ACCESS: 'Please share a summary of the personal data you hold about me and who it was shared with.',
    CORRECTION: 'My delivery address and phone number on file are out of date.',
    ERASURE: 'I no longer use the service. Please erase my data and stop processing it.',
    NOMINATION: 'I want to nominate a family member to exercise my rights.',
    GRIEVANCE: 'I keep receiving promotional SMS after opting out.',
  };
  const requests = received.map((d, i): Request => {
    const name = i === 11 ? PRINCIPAL.name : NAMES[(i + 1) % NAMES.length];
    const type = types[i % types.length];
    const status = statuses[i % statuses.length];
    const closed = status === 'COMPLETED' || status === 'REJECTED';
    return {
      id: `req-${i + 1}`,
      code: `DSR-${String(1001 + i)}`,
      type,
      status,
      principal: name,
      email: emailFor(name),
      details: details[type],
      receivedAt: ago(d),
      dueAt: new Date(Date.now() + (30 - d) * DAY).toISOString(),
      closedAt: closed ? ago(Math.max(0, d - 11)) : null,
      assignee: i % 3 === 2 ? null : i % 2 ? OFFICER : 'Rahul Verma',
      verified: status === 'NEW' ? [] : ['otp', 'match'],
      executed: (closed ? { crm: 'Updated' } : {}) as Record<string, string>,
      messages: status === 'NEW' ? [] : [{ from: 'OFFICER' as const, text: 'We have received your request and started working on it.', at: ago(d - 0.5) }],
    };
  });

  return {
    users: [
      { id: 'u1', name: 'Arjun Mehta', email: 'admin@acme.test', role: 'ADMIN', active: true, lastLoginAt: ago(0.1) },
      { id: 'u2', name: 'Neha Kapoor', email: 'cxo@acme.test', role: 'CXO', active: true, lastLoginAt: ago(1) },
      { id: 'u3', name: OFFICER, email: 'dpo@acme.test', role: 'GRIEVANCE_OFFICER', active: true, lastLoginAt: ago(0.2) },
      { id: 'u4', name: 'Rahul Verma', email: 'dpo2@acme.test', role: 'GRIEVANCE_OFFICER', active: true, lastLoginAt: ago(3) },
      { id: 'u5', name: 'MailWave Services', email: 'ops@mailwave.example', role: 'DATA_PROCESSOR', active: true, lastLoginAt: ago(5) },
      { id: 'u6', name: 'CloudKeep Storage', email: 'dpa@cloudkeep.example', role: 'DATA_PROCESSOR', active: false, lastLoginAt: ago(44) },
    ],
    purposes: PURPOSES,
    notices,
    consents,
    requests,
    verifySteps: [
      { id: 'otp', label: 'OTP sent to registered email / phone', required: true },
      { id: 'match', label: 'Details match the customer record', required: true },
      { id: 'document', label: 'Government ID document reviewed', required: false },
    ],
    systems: [
      { id: 'crm', name: 'CRM', kind: 'Backend database' },
      { id: 'orders', name: 'Orders DB', kind: 'Backend database' },
      { id: 'mail', name: 'MailWave', kind: 'Third-party processor' },
    ],
    audit: [
      { id: 'a1', at: ago(0.1), actor: 'Arjun Mehta', category: 'ADMIN', event: 'Signed in' },
      { id: 'a2', at: ago(6), actor: 'Arjun Mehta', category: 'ADMIN', event: 'Deactivated CloudKeep Storage' },
      { id: 'a3', at: ago(20), actor: 'Arjun Mehta', category: 'NOTICE', event: 'Published Marketing notice v2' },
      { id: 'a4', at: ago(33), actor: 'System', category: 'SCHEMA', event: 'Added field "channel" to consent records' },
      { id: 'a5', at: ago(60), actor: 'Arjun Mehta', category: 'ADMIN', event: 'Added Rahul Verma as Grievance Officer' },
      { id: 'a6', at: ago(120), actor: 'Arjun Mehta', category: 'NOTICE', event: 'Published Order fulfilment notice v1' },
    ],
    nominee: null,
  };
}

const KEY = 'float_demo_v1';
let state: State | null = null;
const listeners = new Set<() => void>();

function read(): State {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return (state = JSON.parse(raw) as State);
  } catch {}
  return (state = seed());
}

function write(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

/** null while server rendering; pages render nothing until the data is there. */
export function useStore(): State | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

const uid = () => Math.random().toString(36).slice(2, 9);
const log = (s: State, actor: string, category: Audit['category'], event: string): Audit[] => [
  { id: uid(), at: now(), actor, category, event },
  ...s.audit,
];
const purposeName = (s: State, key: string) => s.purposes.find((p) => p.key === key)?.name ?? key;

function patchRequest(s: State, id: string, fn: (r: Request) => Partial<Request>) {
  return s.requests.map((r) => (r.id === id ? { ...r, ...fn(r) } : r));
}

export const latestPublished = (notices: Notice[], purposeKey: string) =>
  notices.filter((n) => n.purposeKey === purposeKey && n.status === 'PUBLISHED').sort((a, b) => b.version - a.version)[0];

export const actions = {
  reset() {
    write(seed());
  },

  // Admin
  addUser(actor: string, u: { name: string; email: string; role: UserRole }) {
    const s = read();
    write({ ...s, users: [...s.users, { ...u, id: uid(), active: true, lastLoginAt: null }], audit: log(s, actor, 'ADMIN', `Added ${u.name} as ${u.role}`) });
  },
  setUserRole(actor: string, id: string, role: UserRole) {
    const s = read();
    const u = s.users.find((x) => x.id === id)!;
    write({ ...s, users: s.users.map((x) => (x.id === id ? { ...x, role } : x)), audit: log(s, actor, 'ADMIN', `Changed ${u.name} to ${role}`) });
  },
  toggleUser(actor: string, id: string) {
    const s = read();
    const u = s.users.find((x) => x.id === id)!;
    write({ ...s, users: s.users.map((x) => (x.id === id ? { ...x, active: !x.active } : x)), audit: log(s, actor, 'ADMIN', `${u.active ? 'Deactivated' : 'Reactivated'} ${u.name}`) });
  },
  /** Starts a new draft from the latest version. Published versions are never edited. */
  newDraft(actor: string, purposeKey: string) {
    const s = read();
    const versions = s.notices.filter((n) => n.purposeKey === purposeKey);
    if (versions.some((n) => n.status === 'DRAFT')) return;
    const last = latestPublished(s.notices, purposeKey);
    const version = Math.max(0, ...versions.map((n) => n.version)) + 1;
    write({
      ...s,
      notices: [...s.notices, { id: uid(), purposeKey, version, status: 'DRAFT', publishedAt: null, text: { ...last?.text } }],
      audit: log(s, actor, 'NOTICE', `Created ${purposeName(s, purposeKey)} draft v${version}`),
    });
  },
  saveDraft(actor: string, id: string, lang: string, text: string) {
    const s = read();
    const n = s.notices.find((x) => x.id === id);
    if (!n || n.status !== 'DRAFT') return;
    const next = { ...n.text };
    if (text.trim()) next[lang] = text.trim();
    else delete next[lang];
    write({ ...s, notices: s.notices.map((x) => (x.id === id ? { ...x, text: next } : x)), audit: log(s, actor, 'NOTICE', `Edited ${purposeName(s, n.purposeKey)} draft v${n.version} (${lang})`) });
  },
  publish(actor: string, id: string) {
    const s = read();
    const n = s.notices.find((x) => x.id === id);
    if (!n || n.status !== 'DRAFT' || !n.text.en) return;
    write({
      ...s,
      notices: s.notices.map((x) => (x.id === id ? { ...x, status: 'PUBLISHED', publishedAt: now() } : x)),
      audit: log(s, actor, 'NOTICE', `Published ${purposeName(s, n.purposeKey)} notice v${n.version}`),
    });
  },

  // Data principal
  setConsent(id: string, granted: boolean) {
    const s = read();
    const c = s.consents.find((x) => x.id === id)!;
    const version = latestPublished(s.notices, c.purposeKey)?.version ?? c.noticeVersion;
    write({
      ...s,
      consents: s.consents.map((x) => (x.id === id ? { ...x, granted, at: now(), channel: 'WEB', noticeVersion: granted ? version : x.noticeVersion } : x)),
      audit: log(s, c.principal, 'CONSENT', `${granted ? 'Granted' : 'Withdrew'} consent for ${purposeName(s, c.purposeKey)}`),
    });
  },
  submitRequest(type: DsrType, details: string) {
    const s = read();
    const code = `DSR-${1001 + s.requests.length}`;
    const r: Request = {
      id: uid(), code, type, status: 'NEW', principal: PRINCIPAL.name, email: PRINCIPAL.email, details,
      receivedAt: now(), dueAt: ahead(30), closedAt: null, assignee: null, verified: [], executed: {}, messages: [],
    };
    write({ ...s, requests: [r, ...s.requests], audit: log(s, PRINCIPAL.name, 'REQUEST', `Submitted ${code}`) });
  },
  saveNominee(n: Omit<Nominee, 'savedAt'> | null) {
    const s = read();
    write({ ...s, nominee: n && { ...n, savedAt: now() }, audit: log(s, PRINCIPAL.name, 'REQUEST', n ? `Nominated ${n.name}` : 'Removed nomination') });
  },

  // Requests: officer and principal
  message(id: string, from: Message['from'], text: string) {
    const s = read();
    write({ ...s, requests: patchRequest(s, id, (r) => ({ messages: [...r.messages, { from, text, at: now() }] })) });
  },
  acknowledge(actor: string, id: string) {
    const s = read();
    const r = s.requests.find((x) => x.id === id)!;
    write({
      ...s,
      requests: patchRequest(s, id, () => ({
        assignee: actor,
        status: 'IN_PROGRESS',
        messages: [...r.messages, { from: 'OFFICER', text: `We have received request ${r.code} and are working on it.`, at: now() }],
      })),
      audit: log(s, actor, 'REQUEST', `Acknowledged ${r.code}`),
    });
  },
  toggleVerify(id: string, step: string) {
    const s = read();
    write({ ...s, requests: patchRequest(s, id, (r) => ({ verified: r.verified.includes(step) ? r.verified.filter((v) => v !== step) : [...r.verified, step] })) });
  },
  toggleStepRequired(step: string) {
    const s = read();
    write({ ...s, verifySteps: s.verifySteps.map((v) => (v.id === step ? { ...v, required: !v.required } : v)) });
  },
  addStep(label: string) {
    const s = read();
    write({ ...s, verifySteps: [...s.verifySteps, { id: uid(), label, required: true }] });
  },
  execute(actor: string, id: string, systemId: string, action: 'Erased' | 'Frozen' | 'Updated') {
    const s = read();
    const r = s.requests.find((x) => x.id === id)!;
    const sys = s.systems.find((x) => x.id === systemId)!;
    write({
      ...s,
      requests: patchRequest(s, id, () => ({
        status: 'AWAITING_SYSTEMS',
        executed: { ...r.executed, [systemId]: action },
        messages: [...r.messages, { from: 'SYSTEM', text: `Webhook to ${sys.name} acknowledged: data ${action.toLowerCase()} (simulated).`, at: now() }],
      })),
      audit: log(s, actor, 'REQUEST', `${action} data in ${sys.name} for ${r.code}`),
    });
  },
  close(actor: string, id: string, status: 'COMPLETED' | 'REJECTED', note: string) {
    const s = read();
    const r = s.requests.find((x) => x.id === id)!;
    write({
      ...s,
      requests: patchRequest(s, id, () => ({ status, closedAt: now(), assignee: r.assignee ?? actor, messages: [...r.messages, { from: 'OFFICER', text: note, at: now() }] })),
      audit: log(s, actor, 'REQUEST', `${status === 'COMPLETED' ? 'Resolved' : 'Rejected'} ${r.code}`),
    });
  },
};

export function requestsCsv(requests: Request[]) {
  return [
    ['Code', 'Type', 'Section', 'Status', 'Principal', 'Received', 'Due', 'Closed'],
    ...requests.map((r) => [r.code, DSR[r.type].en, DSR[r.type].section, r.status, maskName(r.principal), r.receivedAt, r.dueAt, r.closedAt ?? '']),
  ];
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const cell = (v: string | number) => {
    const text = String(v);
    // Leading =, +, - or @ would run as a formula in spreadsheet apps.
    const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const blob = new Blob(['﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
