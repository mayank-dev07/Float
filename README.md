# Float — DPDP Consent & Rights Management SaaS

Float helps Indian companies comply with the **Digital Personal Data Protection (DPDP) Act, 2023** and the **DPDP Rules, 2025**. It records every consent and sends each user request to the right team and system. It also keeps the audit trail that proves the company did it.

Most DPDP obligations apply from **13 May 2027**. The Rules were notified on 13 November 2025 and roll out in phases over 18 months.

> Float is a compliance *workflow* tool, not legal advice. Notice wording, deadlines and retention periods are configured by each client's legal counsel.

---

## Table of contents

1. [What it does (in plain words)](#1-what-it-does-in-plain-words)
2. [Who uses it](#2-who-uses-it)
3. [What we build](#3-what-we-build)
4. [Features](#4-features)
5. [Design system](#5-design-system)
6. [Tech stack](#6-tech-stack)
7. [Project structure](#7-project-structure)
8. [Getting started](#8-getting-started)
9. [Environment variables](#9-environment-variables)
10. [Demo accounts](#10-demo-accounts)
11. [API overview](#11-api-overview)
12. [Embedding the consent widget](#12-embedding-the-consent-widget)
13. [Security & compliance by design](#13-security--compliance-by-design)
14. [Roadmap](#14-roadmap)

---

## 1. What it does (in plain words)

| # | Feature | What the service does | Why the company pays |
|---|---|---|---|
| 1 | **Consent Management** | Keeps a record of what each user agreed to, and for which purpose. | Records are created automatically and stay organised. |
| 2 | **Consent Withdrawal** | When a user withdraws consent, every connected system is notified automatically. | Staff no longer handle each request by hand. |
| 3 | **Data Deletion Requests** | Sends deletion requests to the right team and systems, and tracks the work. | Fewer missed requests and delays. |
| 4 | **User Data Requests** | Sends "show me / give me a copy of my data" requests to the right systems. | Less time spent finding data. |
| 5 | **Grievance Management** | Sends complaints to the right team and tracks them until they are resolved. | Complaints are handled in an orderly way. |
| 6 | **Breach Notification** | On a data leak, alerts the team and helps prepare the required notices. | The right steps happen on time in an emergency. |
| 7 | **Compliance Dashboard** | Shows how many requests came in, how many are done and how many are pending. | Everything is monitored from one place. |
| 8 | **Audit Evidence** | Records who did what, when, and what the result was. | Evidence is ready when an auditor or the Board asks. |

Hindi version of the same pitch (used on the landing page):

1. **Consent Management**: यूज़र ने किस काम के लिए अनुमति दी, उसका रिकॉर्ड रखेगी। रिकॉर्ड अपने आप बनेंगे और व्यवस्थित रहेंगे।
2. **Consent Withdrawal**: यूज़र अनुमति वापस ले, तो संबंधित सिस्टम को अपने आप सूचना भेजेगी। कर्मचारियों को हर अनुरोध मैन्युअली संभालना नहीं पड़ेगा।
3. **Data Deletion Requests**: यूज़र डेटा डिलीट करने का अनुरोध करे, तो सही टीम और सिस्टम तक पहुँचाएगी और काम ट्रैक करेगी।
4. **User Data Requests**: यूज़र अपना डेटा देखना या उसकी कॉपी माँगे, तो अनुरोध को संबंधित सिस्टम तक पहुँचाएगी।
5. **Grievance Management**: यूज़र शिकायत करे, तो उसे सही टीम तक भेजेगी और समाधान की स्थिति ट्रैक करेगी।
6. **Breach Notification Workflow**: डेटा लीक की सूचना मिलने पर संबंधित टीम को अलर्ट करेगी और आवश्यक सूचनाएँ तैयार करने में मदद करेगी।
7. **Compliance Dashboard**: कंपनी को दिखाएगी कि कितने अनुरोध आए, कितने पूरे हुए और कितने लंबित हैं।
8. **Audit Evidence**: किसने क्या कार्रवाई की, कब की और उसका क्या परिणाम रहा, उसका रिकॉर्ड रखेगी।

---

## 2. Who uses it

There is **one dashboard app**. What each person sees depends on their **role**, the same way a GitHub organisation has Owner, Member and Read-only users.

| Role | Who | Can do | Cannot do |
|---|---|---|---|
| `SUPER_ADMIN` | Us, the SaaS operator | Create and suspend client companies (tenants), manage plans, view platform health | See any tenant's personal data |
| `ADMIN` | The client company's IT / system admin | Add or remove users, set roles, configure purposes, notices, languages, API keys, webhooks, SLAs | See consent records or personal data (counts only) |
| `CXO` | Leadership (CEO, CTO, compliance head) | View compliance KPIs, consents, requests, breaches and reports | Reply to or act on anything (read-only) |
| `GRIEVANCE_OFFICER` | Grievance Officer / DPO / privacy team | Work the request queue, verify, assign, reply with templates, close requests, run the breach workflow, view the consent ledger | Change system configuration or users |
| **Data Principal** | The client company's customer (end user) | Log in with OTP, see their data and consents, withdraw consent, raise and track rights requests, nominate someone | Anything internal |

Data Principals are not internal users. They use a separate **public privacy portal** and log in with a one-time password (OTP), not a password.

---

## 3. What we build

```
┌─────────────────────────────────────────────────────────────────────┐
│                         apps/web  (Next.js)                         │
│                                                                     │
│  /                    Marketing landing page (EN / हिं, gold theme)  │
│  /login               Internal login                                 │
│  /app/*               Dashboard — menu and data depend on role:      │
│                         SUPER_ADMIN · ADMIN · CXO · GRIEVANCE_OFFICER │
│  /p/[tenant]/*        Public privacy portal for Data Principals      │
│                         (OTP login, white-labelled per tenant)       │
└───────────────────────────────┬─────────────────────────────────────┘
                                │ REST (JSON, JWT)
┌───────────────────────────────▼─────────────────────────────────────┐
│                         apps/api  (NestJS)                          │
│  auth · tenants · users · purposes · notices · consents · principals │
│  requests · templates · breaches · webhooks · reports · audit        │
│  Public API v1 (API-key auth) for client integrations                │
│  Background jobs: webhook retries, SLA timers, emails                │
└───────────────────────────────┬─────────────────────────────────────┘
                                │ Prisma
                       ┌────────▼────────┐        ┌──────────────────┐
                       │   PostgreSQL    │        │ Mailpit (dev SMTP)│
                       └─────────────────┘        └──────────────────┘

packages/widget  →  float-consent.js  (vanilla TS, embedded on client sites)
```

**In short:** one backend, one web app with role-based views, one embeddable JS widget, and one public portal for end users.

---

## 4. Features

### 4.1 Super Admin console (`/app/platform`)
- Tenant list: create, suspend, change plan
- Platform stats: tenants, API calls, failed webhooks (no personal data)
- Impersonation is **not** allowed. Support access must be granted by the tenant Admin and is logged.

### 4.2 Admin (`/app/admin`)
- **Overview:** counts only (users, purposes, notices, API keys, webhook health)
- **Users & roles:** invite, change role, deactivate (history is kept)
- **Purposes:** name, description, data categories, legal basis, retention period (days), mapped systems
- **Notices:** a versioned notice per purpose per language (English and Hindi). Publishing makes a version immutable.
- **Integrations:** API keys (shown once, stored hashed), webhook endpoints with secret, "Send test event"
- **SLA rules:** due period per request type, escalation threshold
- **Branding:** logo, portal name, accent colour, support email
- **Audit integrity:** verify the hash chain and download the report

### 4.3 CXO (`/app/cxo`), read-only
- KPI tiles: active consents, withdrawals (30 days), requests received / closed / pending, SLA met %, overdue, open breaches
- Charts: requests per week, consents by purpose, requests by type
- Read-only lists of consents (masked by default), requests and breaches
- Risk panel: overdue requests, notices missing a Hindi version, purposes with no retention period, failing webhooks
- Reports: export CSV / PDF for a date range

### 4.4 Grievance Officer / DPO (`/app/dpo`)
- **Request queue:** filters (type, status, due), SLA countdown, assignee
- **Request detail:** principal info, identity verification status, timeline, per-system tasks, internal notes, reply composer using templates, close as *Completed* or *Rejected* (reason required)
- **Request types:** access, correction, completion, updating, erasure, grievance, nomination, consent withdrawal
- **Consent ledger:** search by principal, purpose or date, with immutable receipts
- **Templates:** acceptance / rejection templates per request type and language, with merge fields like `{{principal.name}}` and `{{request.id}}`
- **Breaches:** open a breach, 72-hour countdown, Board-intimation and principal-notice drafts, timeline, close
- **Activity:** own actions from the audit log

### 4.5 Data Principal portal (`/p/[tenant]`)
- OTP login with email (phone/SMS in phase 2)
- **My data:** data categories, purposes, who processes it, retention period
- **My consents:** per-purpose status, withdraw in one click (with confirmation)
- **My rights:** tabs for:
  - Right to access information
  - Right to correction, completion, updating and erasure
  - Right of grievance redressal
  - Right to nominate
  - Right to withdraw consent
- **My requests:** status timeline and replies
- Grievance Officer contact, and how to escalate to the Data Protection Board
- English / हिंदी switch, mobile-first

### 4.6 Consent widget (`packages/widget`)
- One `<script>` tag. It renders the notice in the visitor's language with one toggle per purpose.
- "Accept all" and "Reject all" are equally prominent, and nothing is pre-ticked.
- Posts the decision to the Public API and stores an immutable receipt.
- `Float.getConsent(purposeKey)` and `Float.openPreferences()` for the host site.

### 4.7 Cross-cutting
- **Audit log:** every write is logged with actor, role, action, entity, before/after hash, IP and time. Entries are hash-chained (`hash = sha256(prevHash + payload)`).
- **Webhooks:** `consent.granted`, `consent.withdrawn`, `request.task.created`, `request.closed`, `breach.opened`. Signed with HMAC-SHA256 and retried with exponential back-off for 24 hours.
- **SLA engine:** due dates, reminders at 75% of the period, escalation to CXO when overdue
- **i18n:** English and Hindi across the dashboard, portal, widget, emails and templates

---

## 5. Design system

The whole product uses the **royal gold** theme: black, light grey and muted antique gold, with frosted-glass surfaces and serif display type.

### 5.1 Colour tokens

| Token | Value | Use |
|---|---|---|
| `--ink` | `#080808` | Page background, text on gold |
| `--paper` | `#EBEDF1` | Primary text; base of all surfaces |
| `--accent` | `#C6A15B` | Antique gold: primary buttons, selected states, progress, highlights |
| `--text-2` | `rgba(235,237,241,.64)` ≈ `#999B9D` | Secondary text |
| `--muted` | `rgba(235,237,241,.42)` ≈ `#67686A` | Icons, disabled |
| `--surface` | `rgba(235,237,241,.045)` ≈ `#121213` | Glass cards |
| `--surface-2` | `rgba(235,237,241,.075)` ≈ `#19191A` | Raised controls |
| `--surface-hover` | `rgba(235,237,241,.12)` ≈ `#232424` | Hover |
| `--border` | `rgba(235,237,241,.10)` | Card and control borders |
| `--line` | `rgba(235,237,241,.08)` | Dividers, chart tracks |
| `--accent-soft` | `rgba(198,161,91,.14)` | Gold tint chips |
| `--accent-line` | `rgba(198,161,91,.45)` | Gold outlines (selected tab, highlighted card) |

Alternative accents we explored, swappable through `--accent` / `--accent-rgb`: violet `#8B5CF6`, hot pink `#FF3D7F`.

**Status colours** use gold, not traffic lights, to keep the royal feel:

| Status | Style |
|---|---|
| Completed | Solid gold, black text |
| In progress | Gold tint + gold outline, gold text |
| Pending / New | `--surface-2`, light text |
| Rejected / Overdue | Light outline, light text, with an `!` icon (never colour alone) |

### 5.2 Typography

| Use | Font | Notes |
|---|---|---|
| Display: page titles, section headings, big numbers, logo | **Playfair Display** 500–700 | Hindi: **Noto Serif Devanagari** |
| UI and body | **Plus Jakarta Sans** 400–700 | Hindi: **Noto Sans Devanagari** |
| Eyebrow labels | Plus Jakarta Sans 600, 11–12 px, uppercase, letter-spacing `.22em`, preceded by a 28 px gold rule | |

### 5.3 Surfaces and shape
- **Glass:** `background: var(--surface); border: 1px solid var(--border); backdrop-filter: blur(24px)`
- Radius: 36 px panels, 28 px cards, 22–24 px inner cards, full pill for buttons and tabs
- Buttons and controls are at least 44 px high. Icon buttons are 44 px circles with an `aria-label`.
- Icons are inline stroke SVG at 1.5–1.6 px stroke (we use `lucide-react`). No emoji.
- Background: a faint gold radial glow. The landing hero uses the **Silk** WebGL shader (adapted from React Bits) in dimmed gold.
- Motion: AOS-style fade-up on scroll on the landing page only. Dashboards use subtle 150–250 ms transitions. `prefers-reduced-motion` is respected everywhere.

### 5.4 Layout
- Dashboard: glass top bar (logo, tabs, search, notifications, avatar), left icon rail, content max-width 1440 px
- Responsive: rail becomes a horizontal scroller under 760 px, grids collapse to one column, tables scroll in their own box. There is no horizontal page scroll at 360 px.
- Accessibility: WCAG 2.1 AA contrast, real `<button>` / `<a>` / `<label>`, visible gold focus ring

### 5.5 Reference designs in this repo history
- `glass-dashboard/index.html`: the dashboard visual reference (gold, violet and pink variants)
- `dpdp-landing/index.html`: the landing page reference (EN / हिं toggle, Silk background, AOS)

---

## 6. Tech stack

| Layer | Choice |
|---|---|
| Monorepo | pnpm workspaces + Turborepo |
| Web | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, next-intl, TanStack Query, Recharts, lucide-react |
| API | NestJS 11, TypeScript, Prisma ORM, class-validator, Passport JWT, @nestjs/schedule, @nestjs/throttler, Swagger |
| Database | PostgreSQL 16 |
| Email (dev) | Nodemailer → Mailpit |
| Widget | Vanilla TypeScript bundled with tsup (IIFE, < 30 KB gzipped) |
| Tests | Jest (API), Vitest + Testing Library (web), Playwright (E2E) |
| Runtime | Node.js 20 LTS, Docker Compose for Postgres + Mailpit |

---

## 7. Project structure

```
float/
├─ apps/
│  ├─ api/                  NestJS API
│  │  ├─ prisma/            schema.prisma, migrations, seed.ts
│  │  └─ src/
│  │     ├─ common/         guards, decorators, interceptors (audit), filters
│  │     ├─ auth/           internal login (JWT), principal OTP login
│  │     ├─ tenants/  users/  purposes/  notices/  consents/  principals/
│  │     ├─ requests/  templates/  breaches/  webhooks/  reports/  audit/
│  │     ├─ public-api/     v1 endpoints for client integrations (API key)
│  │     └─ jobs/           webhook retry, SLA timers, mail queue
│  └─ web/                  Next.js app
│     └─ src/
│        ├─ app/[locale]/   (marketing)  login  app/{platform,admin,cxo,dpo}  p/[tenant]
│        ├─ components/     ui/ (design system), charts/, layout/
│        ├─ lib/            api client, auth, rbac, format
│        └─ messages/       en.json, hi.json
├─ packages/
│  ├─ widget/               float-consent.js
│  ├─ shared/               shared types, enums, zod schemas
│  └─ config/               eslint, tsconfig, tailwind preset (tokens)
├─ docker-compose.yml       postgres + mailpit
├─ README.md
└─ PLAN.md                  build plan for code generation
```

---

## 8. Getting started

**Prerequisites:** Node.js 20+, pnpm 9+, Docker.

```bash
pnpm install
cp .env.example .env              # defaults work for local dev
docker compose up -d              # Postgres on 5432, Mailpit UI on http://localhost:8025
pnpm db:migrate                   # create tables
pnpm db:seed                      # demo tenant, users, purposes, consents, requests
pnpm dev                          # web on http://localhost:3000, API on http://localhost:4000
```

| Command | What it does |
|---|---|
| `pnpm dev` | Run web, API and widget in watch mode |
| `pnpm build` | Build every app and package |
| `pnpm test` | Unit tests |
| `pnpm test:e2e` | Playwright end-to-end tests |
| `pnpm lint` / `pnpm typecheck` | Static checks |
| `pnpm db:migrate` / `pnpm db:seed` / `pnpm db:reset` | Database tasks |

- API docs (Swagger): http://localhost:4000/docs
- Widget demo page: http://localhost:3000/widget-demo
- OTP and notification emails in dev: http://localhost:8025 (Mailpit)

---

## 9. Environment variables

| Variable | Example | Used by |
|---|---|---|
| `DATABASE_URL` | `postgresql://float:float@localhost:5432/float` | api |
| `JWT_SECRET` | long random string | api |
| `JWT_EXPIRES_IN` | `15m` | api |
| `REFRESH_EXPIRES_IN` | `7d` | api |
| `ENCRYPTION_KEY` | 32-byte base64 (AES-256-GCM for email/phone) | api |
| `SMTP_HOST` / `SMTP_PORT` | `localhost` / `1025` | api |
| `MAIL_FROM` | `Float <no-reply@float.local>` | api |
| `API_PORT` | `4000` | api |
| `WEB_ORIGIN` | `http://localhost:3000` | api (CORS) |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | web, widget |

---

## 10. Demo accounts

Created by `pnpm db:seed`. Password for all internal users: **`Float@2027`**.

| Role | Email | Lands on |
|---|---|---|
| Super Admin | `super@float.local` | `/app/platform` |
| Admin | `admin@acme.test` | `/app/admin` |
| CXO | `cxo@acme.test` | `/app/cxo` |
| Grievance Officer / DPO | `dpo@acme.test` | `/app/dpo` |
| Data Principal | `riya@example.com` (OTP via Mailpit) | `/p/acme` |

Demo tenant: **Acme Retail Pvt Ltd** (`acme`), with 4 purposes, 2 connected systems, about 200 principals, about 600 consent events, 40 requests in mixed states and 1 open breach.

---

## 11. API overview

Internal endpoints use a JWT bearer token and RBAC. Public endpoints use an `x-api-key` header.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`, `POST /portal/auth/otp`, `POST /portal/auth/verify` |
| Tenants (super admin) | `GET/POST /platform/tenants`, `PATCH /platform/tenants/:id` |
| Users (admin) | `GET/POST /users`, `PATCH /users/:id`, `POST /users/:id/deactivate` |
| Purposes / notices (admin) | `GET/POST/PATCH /purposes`, `GET/POST /notices`, `POST /notices/:id/publish` |
| Integrations (admin) | `GET/POST /api-keys`, `DELETE /api-keys/:id`, `GET/POST/PATCH /webhooks`, `POST /webhooks/:id/test` |
| Consents | `GET /consents` (CXO masked, DPO full), `GET /consents/:principalId` |
| Requests (DPO; CXO read) | `GET /requests`, `GET /requests/:id`, `POST /requests/:id/{verify,assign,reply,note,complete,reject}`, `PATCH /requests/:id/tasks/:taskId` |
| Templates (DPO) | `GET/POST/PATCH /templates` |
| Breaches (DPO; CXO read) | `GET/POST /breaches`, `PATCH /breaches/:id`, `POST /breaches/:id/drafts`, `POST /breaches/:id/close` |
| Reports | `GET /reports/kpis`, `GET /reports/trends`, `GET /reports/export?format=csv` |
| Audit | `GET /audit`, `POST /audit/verify` |
| Portal (principal) | `GET /portal/me`, `GET /portal/consents`, `POST /portal/consents/:purposeId/withdraw`, `GET/POST /portal/requests`, `GET/POST /portal/nominee` |
| **Public v1** | `GET /v1/notices`, `POST /v1/consents`, `GET /v1/principals/:ref/consents`, `POST /v1/requests`, `GET /v1/requests/:id`, `POST /v1/requests/:id/tasks/:taskId/ack` |

---

## 12. Embedding the consent widget

```html
<script
  src="https://cdn.float.app/float-consent.js"
  data-tenant="acme"
  data-key="pk_live_xxx"
  data-lang="auto"
  data-purposes="marketing,analytics,order_fulfilment"
  defer></script>

<script>
  window.addEventListener('float:consent', (e) => {
    if (e.detail.marketing) loadMarketingPixel();
  });
  // Float.getConsent('analytics')  -> true | false
  // Float.openPreferences()
  // Float.identify('customer-123')  // link the visitor to your user id after login
</script>
```

---

## 13. Security & compliance by design

- **Tenant isolation:** every row has `tenantId`, and a Prisma middleware or extension enforces it on every query
- **Least privilege:** Admin never receives personal data from the API, and CXO gets masked emails/phones unless explicitly unmasked (the unmask is logged)
- **Encryption:** principal email and phone are encrypted with AES-256-GCM and also stored as a SHA-256 hash for lookups
- **Immutable records:** consent events and audit entries are insert-only. There is no update/delete API, and the audit log is hash-chained.
- **Secrets:** API keys are shown once and stored hashed (SHA-256). Webhook payloads are signed with HMAC-SHA256.
- **Auth:** bcrypt password hashes, short-lived JWT + rotating refresh token in an httpOnly cookie, rate-limited login and OTP endpoints
- **Data residency:** deploy in Indian cloud regions in production
- **Breach readiness:** 72-hour countdown to the Board report, template drafts, and a breach register

---

## 14. Roadmap

| Phase | Scope |
|---|---|
| **1 — MVP** (this repo) | Everything in section 4 on web, English + Hindi, email OTP, webhooks, CSV/PDF reports |
| 2 | Android/iOS SDKs, SMS OTP (DLT gateway), CRM/email connectors (Salesforce, HubSpot, Zoho), SSO + MFA, custom portal domains, more Indian languages |
| 3 | Data discovery in connected systems, verifiable parental consent, Consent Manager interoperability |

---

*Built for the DPDP Act, 2023 and the DPDP Rules, 2025. Confirm all legal deadlines with counsel before go-live.*
