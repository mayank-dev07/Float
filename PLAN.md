# PLAN.md — Build "Float" (DPDP Consent & Rights Management SaaS) in one pass

You are a senior full-stack engineer. Build the complete, working application described below in this repository, end to end, without asking questions. Where something is unspecified, choose the simplest option that satisfies the spec and note it in `DECISIONS.md`.

Read `README.md` first. It explains the product, roles, features and design. This file is the **build specification**: exact stack, schema, endpoints, screens, design tokens, seed data, tests and acceptance criteria.

---

## 0. Ground rules

1. **Stack is fixed:** pnpm workspaces + Turborepo; `apps/web` = Next.js 15 (App Router, TypeScript, React 19); `apps/api` = NestJS 11 + Prisma + PostgreSQL 16; `packages/widget` = vanilla TypeScript; `packages/shared` = shared types/enums/zod schemas; `packages/config` = tsconfig/eslint/tailwind preset. Node 20 LTS.
2. **No stubs, no TODO screens, no lorem ipsum.** Every page in section 7 must load real data from the API, and every button must work. Demo content comes from the seed (section 9).
3. **Work in the phase order of section 12.** After each phase run `pnpm typecheck && pnpm lint && pnpm test`, and fix everything before moving on.
4. **Design must match section 6 exactly:** colours, fonts, glass surfaces and radii. It must be responsive from 360 px to 1920 px with no horizontal page scroll.
5. **Security rules in section 10 are mandatory**, not optional polish.
6. Use TypeScript `strict: true` everywhere. No `any` except at third-party boundaries.
7. Every user-visible string goes through i18n (`en` and `hi`). Hindi must be real Hindi, not transliteration.
8. Do not add services beyond Postgres and Mailpit (no Redis, no Kafka). Background jobs use `@nestjs/schedule` plus Postgres tables.
9. Do not commit secrets. Provide `.env.example` with working local defaults.
10. When finished, every item in section 13 (Definition of Done) must be true.

---

## 1. Repository layout (create exactly this)

```
float/
├─ apps/
│  ├─ api/
│  │  ├─ prisma/{schema.prisma, seed.ts}
│  │  ├─ src/
│  │  │  ├─ main.ts, app.module.ts
│  │  │  ├─ common/
│  │  │  │  ├─ prisma/prisma.service.ts           # tenant-scoped helpers
│  │  │  │  ├─ crypto/crypto.service.ts           # AES-256-GCM, sha256, hmac, bcrypt
│  │  │  │  ├─ auth/{jwt.strategy.ts, jwt-auth.guard.ts, roles.guard.ts, roles.decorator.ts, current-user.decorator.ts}
│  │  │  │  ├─ auth/{api-key.guard.ts, principal-auth.guard.ts}
│  │  │  │  ├─ audit/{audit.service.ts, audit.interceptor.ts, audited.decorator.ts}
│  │  │  │  ├─ mail/{mail.service.ts, templates/*.hbs}
│  │  │  │  ├─ i18n/{en.json, hi.json}            # server-side email strings
│  │  │  │  └─ filters/http-exception.filter.ts
│  │  │  ├─ auth/            # internal login, refresh, logout, me
│  │  │  ├─ platform/        # SUPER_ADMIN: tenants, platform stats
│  │  │  ├─ users/  purposes/  notices/  systems/  api-keys/  webhooks/  sla/  branding/
│  │  │  ├─ consents/  principals/  requests/  templates/  breaches/  reports/  audit/
│  │  │  ├─ portal/          # Data Principal OTP auth + self-service
│  │  │  ├─ public-api/      # /v1/* for client integrations (API key)
│  │  │  └─ jobs/            # webhook dispatcher, SLA scanner
│  │  └─ test/               # e2e (supertest)
│  └─ web/
│     ├─ src/
│     │  ├─ app/
│     │  │  ├─ layout.tsx, globals.css, page.tsx           # landing
│     │  │  ├─ login/page.tsx
│     │  │  ├─ app/layout.tsx                              # authenticated shell
│     │  │  ├─ app/page.tsx                                # redirects by role
│     │  │  ├─ app/platform/**                             # SUPER_ADMIN
│     │  │  ├─ app/admin/**                                # ADMIN
│     │  │  ├─ app/cxo/**                                  # CXO
│     │  │  ├─ app/dpo/**                                  # GRIEVANCE_OFFICER
│     │  │  ├─ p/[tenant]/**                               # Data Principal portal
│     │  │  └─ widget-demo/page.tsx                        # demo site embedding the widget
│     │  ├─ components/{ui, layout, charts, landing}/
│     │  ├─ lib/{api.ts, auth.ts, rbac.ts, format.ts, query.ts}
│     │  ├─ i18n/{request.ts}  messages/{en.json, hi.json}
│     │  └─ middleware.ts
│     └─ public/
├─ packages/
│  ├─ widget/src/{index.ts, ui.ts, styles.ts, i18n.ts}  → dist/float-consent.js
│  ├─ shared/src/{enums.ts, types.ts, schemas.ts}
│  └─ config/{tsconfig.base.json, eslint.config.mjs, tailwind-preset.ts}
├─ docker-compose.yml, .env.example, turbo.json, pnpm-workspace.yaml, package.json
├─ README.md, PLAN.md, DECISIONS.md
```

Root `package.json` scripts: `dev`, `build`, `test`, `test:e2e`, `lint`, `typecheck`, `db:migrate` (`prisma migrate dev`), `db:seed`, `db:reset`, `format`.

`docker-compose.yml`:
- `postgres:16-alpine`: user/password/db `float`, port 5432, named volume
- `axllent/mailpit`: SMTP 1025, UI 8025

The web app serves the built widget at `/float-consent.js`. Copy `packages/widget/dist/float-consent.js` to `apps/web/public/` in the widget's `build` and `dev` scripts.

---

## 2. Domain model — Prisma schema (use as-is)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  SUPER_ADMIN
  ADMIN
  CXO
  GRIEVANCE_OFFICER
}
enum TenantStatus {
  ACTIVE
  SUSPENDED
}
enum UserStatus {
  INVITED
  ACTIVE
  DEACTIVATED
}
enum Lang {
  en
  hi
}
enum NoticeStatus {
  DRAFT
  PUBLISHED
  RETIRED
}
enum ConsentAction {
  GRANTED
  WITHDRAWN
}
enum Channel {
  WIDGET
  PORTAL
  API
  DASHBOARD
}
enum RequestType {
  ACCESS
  CORRECTION
  COMPLETION
  UPDATING
  ERASURE
  GRIEVANCE
  NOMINATION
  WITHDRAWAL
}
enum RequestStatus {
  NEW
  VERIFYING
  IN_PROGRESS
  AWAITING_SYSTEMS
  COMPLETED
  REJECTED
}
enum TaskStatus {
  PENDING
  SENT
  ACKNOWLEDGED
  FAILED
}
enum MessageKind {
  TO_PRINCIPAL
  FROM_PRINCIPAL
  INTERNAL_NOTE
}
enum TemplateOutcome {
  ACCEPT
  REJECT
  INFO
}
enum BreachStatus {
  OPEN
  CONTAINED
  BOARD_NOTIFIED
  PRINCIPALS_NOTIFIED
  CLOSED
}
enum DeliveryStatus {
  PENDING
  SUCCEEDED
  FAILED
  DEAD
}
enum ApiKeyKind {
  PUBLISHABLE
  SECRET
}

model Tenant {
  id            String       @id @default(uuid())
  slug          String       @unique
  name          String
  status        TenantStatus @default(ACTIVE)
  plan          String       @default("starter")
  brandName     String?
  logoUrl       String?
  accentHex     String       @default("#C6A15B")
  supportEmail  String?
  dpoName       String?
  dpoEmail      String?
  defaultLang   Lang         @default(en)
  createdAt     DateTime     @default(now())

  users         User[]
  purposes      Purpose[]
  notices       NoticeVersion[]
  principals    DataPrincipal[]
  consentEvents ConsentEvent[]
  consentStates ConsentState[]
  systems       ConnectedSystem[]
  apiKeys       ApiKey[]
  webhooks      WebhookEndpoint[]
  requests      Request[]
  templates     Template[]
  breaches      Breach[]
  slaRules      SlaRule[]
}

model User {
  id               String         @id @default(uuid())
  tenantId         String?        // null only for SUPER_ADMIN
  tenant           Tenant?        @relation(fields: [tenantId], references: [id])
  email            String         @unique
  name             String
  passwordHash     String
  role             Role
  status           UserStatus     @default(ACTIVE)
  preferredLang    Lang           @default(en)
  lastLoginAt      DateTime?
  createdAt        DateTime       @default(now())
  refreshTokens    RefreshToken[]
  assignedRequests Request[]      @relation("Assignee")

  @@index([tenantId, role])
}

model RefreshToken {
  id        String    @id @default(uuid())
  userId    String
  user      User      @relation(fields: [userId], references: [id])
  tokenHash String    @unique
  expiresAt DateTime
  revokedAt DateTime?
  createdAt DateTime  @default(now())
}

model Purpose {
  id             String          @id @default(uuid())
  tenantId       String
  tenant         Tenant          @relation(fields: [tenantId], references: [id])
  key            String          // e.g. "marketing" — used by widget/API
  name           String
  nameHi         String?
  description    String
  descriptionHi  String?
  dataCategories String[]
  legalBasis     String          @default("CONSENT")
  retentionDays  Int?
  isEssential    Boolean         @default(false) // shown as "always on", not toggleable
  isActive       Boolean         @default(true)
  createdAt      DateTime        @default(now())
  notices        NoticeVersion[]
  systems        PurposeSystem[]
  consentEvents  ConsentEvent[]
  consentStates  ConsentState[]

  @@unique([tenantId, key])
}

model NoticeVersion {
  id            String         @id @default(uuid())
  tenantId      String
  tenant        Tenant         @relation(fields: [tenantId], references: [id])
  purposeId     String
  purpose       Purpose        @relation(fields: [purposeId], references: [id])
  lang          Lang
  version       Int
  title         String
  body          String         // markdown
  status        NoticeStatus   @default(DRAFT)
  publishedAt   DateTime?
  retiredAt     DateTime?
  createdAt     DateTime       @default(now())
  consentEvents ConsentEvent[]

  @@unique([purposeId, lang, version])
}

model DataPrincipal {
  id            String          @id @default(uuid())
  tenantId      String
  tenant        Tenant          @relation(fields: [tenantId], references: [id])
  externalRef   String?         // client's user id, or "anon:<uuid>" from widget
  emailEnc      String?
  emailHash     String?
  phoneEnc      String?
  phoneHash     String?
  displayName   String?
  preferredLang Lang            @default(en)
  isChild       Boolean         @default(false)
  createdAt     DateTime        @default(now())
  consentEvents ConsentEvent[]
  consentStates ConsentState[]
  requests      Request[]
  nominees      Nominee[]
  otpCodes      OtpCode[]

  @@unique([tenantId, emailHash])
  @@unique([tenantId, externalRef])
}

model OtpCode {
  id          String        @id @default(uuid())
  principalId String
  principal   DataPrincipal @relation(fields: [principalId], references: [id])
  codeHash    String
  expiresAt   DateTime
  attempts    Int           @default(0)
  usedAt      DateTime?
  createdAt   DateTime      @default(now())
}

model ConsentEvent {
  id              String         @id @default(uuid())
  tenantId        String
  tenant          Tenant         @relation(fields: [tenantId], references: [id])
  principalId     String
  principal       DataPrincipal  @relation(fields: [principalId], references: [id])
  purposeId       String
  purpose         Purpose        @relation(fields: [purposeId], references: [id])
  noticeVersionId String?
  noticeVersion   NoticeVersion? @relation(fields: [noticeVersionId], references: [id])
  action          ConsentAction
  channel         Channel
  ip              String?
  userAgent       String?
  createdAt       DateTime       @default(now())

  @@index([tenantId, createdAt])
  @@index([principalId, purposeId])
}

model ConsentState {
  id          String        @id @default(uuid())
  tenantId    String
  tenant      Tenant        @relation(fields: [tenantId], references: [id])
  principalId String
  principal   DataPrincipal @relation(fields: [principalId], references: [id])
  purposeId   String
  purpose     Purpose       @relation(fields: [purposeId], references: [id])
  status      ConsentAction
  lastEventId String
  updatedAt   DateTime      @updatedAt

  @@unique([principalId, purposeId])
  @@index([tenantId, status])
}

model ConnectedSystem {
  id         String           @id @default(uuid())
  tenantId   String
  tenant     Tenant           @relation(fields: [tenantId], references: [id])
  name       String
  type       String           // CRM | DATABASE | EMAIL | ANALYTICS | OTHER
  ownerTeam  String?
  ownerEmail String?
  webhookId  String?
  webhook    WebhookEndpoint? @relation(fields: [webhookId], references: [id])
  purposes   PurposeSystem[]
  tasks      RequestTask[]
  createdAt  DateTime         @default(now())
}

model PurposeSystem {
  purposeId      String
  systemId       String
  purpose        Purpose         @relation(fields: [purposeId], references: [id])
  system         ConnectedSystem @relation(fields: [systemId], references: [id])
  dataCategories String[]

  @@id([purposeId, systemId])
}

model ApiKey {
  id         String     @id @default(uuid())
  tenantId   String
  tenant     Tenant     @relation(fields: [tenantId], references: [id])
  name       String
  kind       ApiKeyKind
  prefix     String     // first 12 chars for display, e.g. "pk_live_ab12"
  keyHash    String     @unique
  lastUsedAt DateTime?
  revokedAt  DateTime?
  createdAt  DateTime   @default(now())
}

model WebhookEndpoint {
  id         String            @id @default(uuid())
  tenantId   String
  tenant     Tenant            @relation(fields: [tenantId], references: [id])
  url        String
  secretEnc  String
  events     String[]
  isActive   Boolean           @default(true)
  createdAt  DateTime          @default(now())
  deliveries WebhookDelivery[]
  systems    ConnectedSystem[]
}

model WebhookDelivery {
  id             String          @id @default(uuid())
  tenantId       String
  endpointId     String
  endpoint       WebhookEndpoint @relation(fields: [endpointId], references: [id])
  event          String
  payload        Json
  status         DeliveryStatus  @default(PENDING)
  attempts       Int             @default(0)
  nextAttemptAt  DateTime        @default(now())
  lastStatusCode Int?
  lastError      String?
  requestTaskId  String?
  createdAt      DateTime        @default(now())

  @@index([status, nextAttemptAt])
}

model Request {
  id            String           @id @default(uuid())
  tenantId      String
  tenant        Tenant           @relation(fields: [tenantId], references: [id])
  code          String           @unique // REQ-<tenantSlug>-000123
  principalId   String
  principal     DataPrincipal    @relation(fields: [principalId], references: [id])
  type          RequestType
  status        RequestStatus    @default(NEW)
  channel       Channel
  subject       String?
  details       String?
  payload       Json?            // e.g. correction fields, nominee info, purposeId for withdrawal
  receivedAt    DateTime         @default(now())
  dueAt         DateTime
  verifiedAt    DateTime?
  assigneeId    String?
  assignee      User?            @relation("Assignee", fields: [assigneeId], references: [id])
  remindedAt    DateTime?
  escalatedAt   DateTime?
  closedAt      DateTime?
  outcomeReason String?
  tasks         RequestTask[]
  messages      RequestMessage[]

  @@index([tenantId, status])
  @@index([tenantId, dueAt])
}

model RequestTask {
  id             String          @id @default(uuid())
  requestId      String
  request        Request         @relation(fields: [requestId], references: [id])
  systemId       String
  system         ConnectedSystem @relation(fields: [systemId], references: [id])
  action         String          // EXPORT | CORRECT | ERASE | STOP_PROCESSING
  status         TaskStatus      @default(PENDING)
  acknowledgedAt DateTime?
  note           String?
  createdAt      DateTime        @default(now())
}

model RequestMessage {
  id         String      @id @default(uuid())
  requestId  String
  request    Request     @relation(fields: [requestId], references: [id])
  kind       MessageKind
  authorId   String?
  templateId String?
  body       String
  createdAt  DateTime    @default(now())
}

model Template {
  id          String          @id @default(uuid())
  tenantId    String
  tenant      Tenant          @relation(fields: [tenantId], references: [id])
  requestType RequestType
  outcome     TemplateOutcome
  lang        Lang
  name        String
  subject     String
  body        String          // supports {{principal.name}} {{request.code}} {{request.type}} {{tenant.name}} {{dpo.name}} {{dpo.email}} {{reason}}
  isActive    Boolean         @default(true)
  createdAt   DateTime        @default(now())
}

model Nominee {
  id          String        @id @default(uuid())
  principalId String
  principal   DataPrincipal @relation(fields: [principalId], references: [id])
  nameEnc     String
  relation    String
  contactEnc  String
  createdAt   DateTime      @default(now())
  revokedAt   DateTime?
}

model Breach {
  id                   String        @id @default(uuid())
  tenantId             String
  tenant               Tenant        @relation(fields: [tenantId], references: [id])
  code                 String        @unique // BR-<tenantSlug>-0001
  title                String
  description          String
  discoveredAt         DateTime
  reportedById         String?
  dataCategories       String[]
  principalsAffected   Int           @default(0)
  status               BreachStatus  @default(OPEN)
  boardDueAt           DateTime      // discoveredAt + 72h
  boardNotifiedAt      DateTime?
  principalsNotifiedAt DateTime?
  boardDraft           String?
  principalDraft       String?
  closedAt             DateTime?
  createdAt            DateTime      @default(now())
  events               BreachEvent[]
}

model BreachEvent {
  id        String   @id @default(uuid())
  breachId  String
  breach    Breach   @relation(fields: [breachId], references: [id])
  actorId   String?
  type      String   // CREATED | UPDATED | CONTAINED | DRAFTED | BOARD_NOTIFIED | PRINCIPALS_NOTIFIED | CLOSED | NOTE
  note      String
  createdAt DateTime @default(now())
}

model SlaRule {
  id          String      @id @default(uuid())
  tenantId    String
  tenant      Tenant      @relation(fields: [tenantId], references: [id])
  requestType RequestType
  dueDays     Int
  reminderPct Int         @default(75)

  @@unique([tenantId, requestType])
}

model AuditEvent {
  id        BigInt   @id @default(autoincrement())
  tenantId  String?
  actorType String   // USER | PRINCIPAL | API_KEY | SYSTEM
  actorId   String?
  actorRole String?
  action    String   // e.g. "request.reply", "consent.withdrawn", "user.role_changed"
  entity    String
  entityId  String?
  meta      Json?
  ip        String?
  createdAt DateTime @default(now())
  prevHash  String
  hash      String   @unique

  @@index([tenantId, createdAt])
  @@index([entity, entityId])
}
```

**Rules on the model**

- `ConsentEvent` and `AuditEvent` are **insert-only**. Expose no update or delete for them anywhere.
- `ConsentState` is the current snapshot, upserted in the same transaction as each `ConsentEvent`.
- Audit hash chain: inside a transaction, take `pg_advisory_xact_lock(hashtext(coalesce(tenantId,'platform')))`, read the latest `hash` for that tenant (or `"GENESIS"`), compute `hash = sha256(prevHash + canonicalJSON({tenantId, actorType, actorId, actorRole, action, entity, entityId, meta, createdAt}))`, then insert.
- `Request.dueAt = receivedAt + SlaRule.dueDays`. If no rule exists, default to 30 days and flag it in the CXO risk panel.
- Email and phone are encrypted with AES-256-GCM (`ENCRYPTION_KEY`) and stored with a sha256 hash of the lower-cased, trimmed value for lookups.

---

## 3. Roles and permissions (enforce in the API)

Implement `@Roles(...)` + `RolesGuard`, and a `TenantGuard` that injects `req.tenantId` from the JWT. **Every** tenant-owned query must filter by `tenantId`. Write a helper `prisma.forTenant(tenantId)`, or always pass `where: { tenantId }`, and add a unit test proving cross-tenant access returns 404.

| Resource / action | SUPER_ADMIN | ADMIN | CXO | GRIEVANCE_OFFICER |
|---|---|---|---|---|
| Tenants CRUD, platform stats | ✅ | ❌ | ❌ | ❌ |
| Users: list / invite / role / deactivate | ❌ | ✅ | ❌ | ❌ |
| Purposes, notices, systems, SLA, branding | ❌ | ✅ | read | read |
| API keys, webhooks | ❌ | ✅ | ❌ | ❌ |
| Consent ledger | ❌ | counts only | read (masked) | ✅ full |
| Requests: list / view | ❌ | counts only | read (masked) | ✅ |
| Requests: verify / assign / reply / note / complete / reject / tasks | ❌ | ❌ | ❌ | ✅ |
| Templates | ❌ | ❌ | read | ✅ |
| Breaches | ❌ | ❌ | read | ✅ |
| Reports & exports | platform-level | ❌ | ✅ | ✅ |
| Audit log | platform events | config/user events | ✅ | own + request/breach |
| Unmask principal email/phone | ❌ | ❌ | ✅ (each unmask audited) | ✅ |

- **ADMIN must never receive personal data.** Responses to ADMIN contain no emails, phones, names or consent rows, only aggregates. Add an e2e test that asserts this.
- **Masking for CXO:** `r***@example.com`, `+91 98******10`. The query `?unmask=true` returns real values and writes an audit event `pii.unmasked`.
- **SUPER_ADMIN** has `tenantId = null` and cannot call tenant endpoints. Return 403.

---

## 4. API (NestJS) — modules and endpoints

Global conventions:
- Prefix: none. Internal routes at `/…`, public integration routes at `/v1/…`.
- Validation with `class-validator` DTOs plus `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`.
- Pagination: `?page=1&pageSize=20`, response `{ data, page, pageSize, total }`.
- Errors: `{ statusCode, error, message, details? }`.
- Swagger at `/docs`, with tags per module.
- CORS: origin `WEB_ORIGIN`, `credentials: true`. For `/v1/*`, any origin (the widget runs on client sites), without credentials.
- Rate limits (`@nestjs/throttler`): login 10/min/IP; OTP request 5 per 15 min per email; `/v1/*` 600/min per key.
- Every mutating endpoint is decorated `@Audited('<action>', '<entity>')`. The interceptor writes the audit event after success, including the IP.

### 4.1 Auth (internal users)
- `POST /auth/login {email,password}` → set httpOnly cookies `float_at` (JWT, 15 min) and `float_rt` (opaque refresh, 7 days, stored hashed). Returns `{ user }`.
- `POST /auth/refresh` → rotate the refresh token and issue a new access token.
- `POST /auth/logout` → revoke the refresh token and clear cookies.
- `GET /auth/me` → `{ id, name, email, role, tenant: {id, slug, name, brandName} | null, preferredLang }`.
- Cookies: `SameSite=Lax`, `Secure` in production, `Path=/`.
- JWT payload: `{ sub, role, tenantId }`.

### 4.2 Platform (SUPER_ADMIN)
- `GET /platform/stats` → tenants (active/suspended), principals total, consent events (30d), requests (30d), webhook failure rate. Aggregates only.
- `GET /platform/tenants`, `POST /platform/tenants {name, slug, adminName, adminEmail}` → creates the tenant, default SLA rules, default templates (EN+HI), and an ADMIN user with a temporary password emailed via Mailpit.
- `PATCH /platform/tenants/:id {status, plan, name}`.

### 4.3 Admin
- Users: `GET /users`, `POST /users {name,email,role}` (role ∈ ADMIN | CXO | GRIEVANCE_OFFICER; sends invite email with a temporary password), `PATCH /users/:id {role,name}`, `POST /users/:id/deactivate`. An Admin cannot deactivate themselves or demote the last Admin.
- Purposes: `GET/POST /purposes`, `PATCH /purposes/:id`. Mapping systems: `PUT /purposes/:id/systems [{systemId, dataCategories}]`.
- Notices: `GET /notices?purposeId=`, `POST /notices {purposeId, lang, title, body}` (creates the next DRAFT version), `PATCH /notices/:id` (DRAFT only), `POST /notices/:id/publish` (retires the previous PUBLISHED one for the same purpose+lang).
- Systems: `GET/POST /systems`, `PATCH /systems/:id`.
- API keys: `GET /api-keys`, `POST /api-keys {name, kind}` → returns the full key **once** (`pk_live_…` / `sk_live_…`, 32 random bytes base62), `DELETE /api-keys/:id` (revoke).
- Webhooks: `GET/POST /webhooks {url, events[]}` (generates a secret, shown once), `PATCH /webhooks/:id`, `POST /webhooks/:id/test`, `GET /webhooks/:id/deliveries`.
- SLA: `GET /sla`, `PUT /sla [{requestType, dueDays, reminderPct}]`.
- Branding: `GET/PATCH /branding {brandName, logoUrl, accentHex, supportEmail, dpoName, dpoEmail, defaultLang}`.
- `GET /admin/overview` → counts: users by role, active purposes, published notices per lang, missing Hindi notices, API keys, webhook health (success % over 24 h).

### 4.4 Consents
- `GET /consents?purposeId=&status=&from=&to=&q=` → ledger events with principal (masked for CXO).
- `GET /consents/principals/:principalId` → state per purpose + event history.
- `GET /consents/:eventId/receipt` → JSON receipt with all fields, notice version and title, and an audit hash reference.

**Consent service `recordConsent({tenantId, principalId, purposeKey, action, channel, noticeVersionId?, ip, ua})`:**
1. Resolve the purpose. Reject toggling an `isEssential` purpose.
2. Insert a `ConsentEvent`, upsert the `ConsentState`, and write an audit event.
3. On `WITHDRAWN`, enqueue a `consent.withdrawn` `WebhookDelivery` for every active endpoint subscribed to it. Also create one `RequestTask` (action `STOP_PROCESSING`) per mapped system, under an auto-created `WITHDRAWAL` request that is marked COMPLETED immediately with channel = source. This gives one auditable record per withdrawal.
4. On `GRANTED`, enqueue `consent.granted`.

### 4.5 Requests (Grievance Officer)
- `GET /requests?status=&type=&due=overdue|today|week&assignee=me|unassigned&q=` (CXO: read, masked).
- `GET /requests/:id` → request, principal (unmasked for DPO), tasks with system, messages, and audit timeline.
- `POST /requests/:id/verify` → sets `verifiedAt` and moves `NEW → IN_PROGRESS`. For portal requests, identity is already verified by OTP, so these are auto-verified at creation.
- `POST /requests/:id/assign {userId}` (a GRIEVANCE_OFFICER in the same tenant).
- `POST /requests/:id/route` → creates a `RequestTask` per system mapped to the relevant purposes (ACCESS→EXPORT, CORRECTION/COMPLETION/UPDATING→CORRECT, ERASURE→ERASE) and enqueues a `request.task.created` webhook per task. Status becomes `AWAITING_SYSTEMS`.
- `PATCH /requests/:id/tasks/:taskId {status, note}` (manual acknowledgement).
- `POST /requests/:id/note {body}` → internal note.
- `POST /requests/:id/reply {templateId?, body}` → `TO_PRINCIPAL` message, emailed to the principal and visible in the portal.
- `POST /requests/:id/complete {templateId?, body}` → requires all tasks ACKNOWLEDGED (or `force` plus a reason). Sets COMPLETED and `closedAt`, sends the reply, enqueues `request.closed`.
- `POST /requests/:id/reject {templateId?, body, reason}` → `reason` is required. Sets REJECTED and enqueues `request.closed`.
- Template rendering: replace `{{…}}` merge fields server-side, and HTML-escape values.
- For `NOMINATION` requests, completing creates or updates the `Nominee` from `payload`.
- For `WITHDRAWAL` requests, completing calls `recordConsent(... WITHDRAWN, channel: DASHBOARD)`.

### 4.6 Templates
- `GET /templates?requestType=&lang=`, `POST /templates`, `PATCH /templates/:id`, `POST /templates/:id/preview {requestId}` → rendered text.

### 4.7 Breaches
- `GET /breaches`, `POST /breaches {title, description, discoveredAt, dataCategories[], principalsAffected}` → `boardDueAt = discoveredAt + 72h`. Emails every GRIEVANCE_OFFICER and CXO in the tenant, and enqueues `breach.opened`.
- `PATCH /breaches/:id` (fields + status transitions), `POST /breaches/:id/note`.
- `POST /breaches/:id/drafts` → generates `boardDraft` and `principalDraft` from built-in EN/HI templates (what happened, when, data categories, likely impact, mitigation steps, contact). The officer edits and saves them.
- `POST /breaches/:id/mark-board-notified`, `POST /breaches/:id/notify-principals {principalIds?|all}` (sends emails and records count and time), `POST /breaches/:id/close`.

### 4.8 Reports
- `GET /reports/kpis?from=&to=` → `{ activeConsents, withdrawals, requestsReceived, requestsClosed, requestsPending, slaMetPct, overdue, openBreaches, avgCloseDays }`
- `GET /reports/trends?weeks=12` → per ISO week: received, closed, withdrawals.
- `GET /reports/breakdown` → consents by purpose (granted/withdrawn), requests by type and status, channel split.
- `GET /reports/risks` → overdue requests (top 10), purposes without retention, purposes missing a published Hindi notice, webhook endpoints with less than 90% success, unassigned requests older than 2 days.
- `GET /reports/export?type=requests|consents|audit&format=csv|pdf&from=&to=` → CSV (streamed) or PDF (pdfkit; gold header band, tenant name, period, KPI summary, table).

### 4.9 Audit
- `GET /audit?entity=&actorId=&action=&from=&to=` (scope per section 3).
- `POST /audit/verify` → recomputes the chain for the tenant and returns `{ ok, checked, firstBrokenId? }`.
- `GET /audit/evidence?requestId=|breachId=|principalId=` → a JSON evidence pack (all related events, consents, messages, tasks) with a sha256 of the pack.

### 4.10 Portal (Data Principal) — `/portal/*`
- `POST /portal/auth/otp {tenantSlug, email}` → if the principal exists for that tenant (by emailHash), create a 6-digit OTP (hashed, 10 min, max 5 attempts) and email it. **Always return 200 with the same body** to avoid user enumeration.
- `POST /portal/auth/verify {tenantSlug, email, code}` → sets httpOnly cookie `float_pt` (JWT `{sub: principalId, tenantId, typ:'principal'}`, 30 min).
- `POST /portal/auth/logout`.
- `GET /portal/tenant/:slug` (public) → branding, DPO contact, languages.
- `GET /portal/me` → display name, masked email, preferred lang, nominee (masked).
- `GET /portal/my-data` → per purpose: name, description, data categories, systems (names only), retention days, consent status.
- `GET /portal/consents`, `POST /portal/consents/:purposeId/withdraw`, `POST /portal/consents/:purposeId/grant`.
- `GET /portal/requests`, `GET /portal/requests/:id` (no internal notes), `POST /portal/requests {type, subject, details, payload}`. Allowed types: ACCESS, CORRECTION, COMPLETION, UPDATING, ERASURE, GRIEVANCE, NOMINATION. Auto-verified.
- `GET /portal/nominee`, `POST /portal/nominee {name, relation, contact}` → creates a NOMINATION request.
- `PATCH /portal/me {preferredLang}`.

### 4.11 Public API v1 — `x-api-key`
- PUBLISHABLE keys may call: `GET /v1/config`, `GET /v1/notices`, `POST /v1/consents`, `GET /v1/consents/:ref`.
- SECRET keys may call everything, including `POST /v1/requests`, `GET /v1/requests/:id`, `POST /v1/requests/:id/tasks/:taskId/ack`, `POST /v1/principals {externalRef, email?, phone?, name?}`.
- `GET /v1/config` → tenant branding, languages, and active purposes with the current PUBLISHED notice per language.
- `POST /v1/consents {externalRef, decisions: {[purposeKey]: boolean}, lang, noticeVersionIds?}` → creates the principal if missing, then records one event per changed purpose. Returns the receipt id(s).
- `GET /v1/consents/:externalRef` → `{ [purposeKey]: boolean }`.
- `POST /v1/requests/:id/tasks/:taskId/ack {status: 'ACKNOWLEDGED'|'FAILED', note}` → when all tasks are acknowledged, the request status returns to `IN_PROGRESS` with a system note "All systems confirmed".

### 4.12 Jobs (`@nestjs/schedule`)
- **WebhookDispatcher** (every 15 s): take up to 50 `PENDING` deliveries with `nextAttemptAt <= now()`, using `FOR UPDATE SKIP LOCKED` via `$queryRaw`.
  - POST JSON `{id, event, createdAt, tenant, data}` with headers `x-float-event`, `x-float-delivery`, `x-float-signature: sha256=<hmac(secret, rawBody)>`, and a 10 s timeout.
  - A 2xx response means SUCCEEDED (and the linked task becomes SENT). Otherwise retry after 1m, 5m, 30m, 2h, 6h and 12h, then mark it DEAD, mark the task FAILED, and add a risk.
- **SlaScanner** (every 5 min):
  - When a request passes `reminderPct` of its period, email the assignee (or all officers) and set `remindedAt`.
  - When a request is overdue and `escalatedAt` is null, email the CXO(s) and set `escalatedAt`.
  - Write an audit event in both cases.
- **BreachClock** (every 15 min): at 48 h and 66 h since discovery, if the Board has not been notified, email the officers and CXO.
- **OtpCleanup** (hourly): delete expired OTPs.

### 4.13 Mail
- Nodemailer to `SMTP_HOST:SMTP_PORT` (Mailpit in dev). Handlebars templates in EN/HI, styled with the gold theme: black background, gold header rule, Playfair title.
- Templates: user invite, OTP, request received (to principal), request reply, request closed, SLA reminder, SLA escalation, breach alert (internal), breach notice (principal), consent receipt.

---

## 5. Consent widget — `packages/widget`

- Bundled with tsup → `dist/float-consent.js` (IIFE, global `Float`, ES2018, minified, **< 30 KB gzipped**). No framework.
- It reads its configuration from its own `<script>` tag: `data-tenant`, `data-key`, `data-lang` (`auto`|`en`|`hi`), `data-api` (default `NEXT_PUBLIC_API_URL`), `data-position` (`bottom`|`center`).
- Flow:
  1. Get or create an anonymous id in `localStorage` (`float_anon`), wrapped in try/catch. Use `externalRef = "anon:<uuid>"` until `Float.identify(ref)` is called, which re-posts the current decisions under the new ref.
  2. `GET /v1/config` and `GET /v1/consents/:ref`. If any non-essential purpose has no decision, or the stored notice version is older than the published one, show the banner.
  3. Banner (Shadow DOM so host CSS cannot break it): Playfair title, short text, "Accept all" and "Reject all" with **equal prominence**, and "Manage preferences" which opens a panel with one toggle per purpose (essential purposes are locked on). Each toggle has the purpose name, its description, data categories, retention, and a "Read full notice" expander. There is an EN/हिं switch.
  4. On save → `POST /v1/consents`, store the decisions locally, and dispatch `window` event `float:consent` with `{ [purposeKey]: boolean }`.
- API: `Float.getConsent(key)`, `Float.getAll()`, `Float.openPreferences()`, `Float.identify(ref)`, `Float.on('consent', fn)`.
- Styling: gold theme tokens from section 6, glass panel, focus-trap in the panel, Esc closes, fully keyboard accessible, `role="dialog"` + `aria-modal`, respects `prefers-reduced-motion`.
- `apps/web/src/app/widget-demo/page.tsx`: a fake "Acme Retail" shop page that loads `/float-consent.js` with the seeded publishable key. It shows the live consent state and has an "Identify as riya@example.com" button.

---

## 6. Design system (apply to web, widget, emails)

### 6.1 Tokens — `apps/web/src/app/globals.css`

```css
:root {
  --ink: #080808;
  --paper: #ebedf1;
  --accent: #c6a15b;
  --paper-rgb: 235, 237, 241;
  --accent-rgb: 198, 161, 91;

  --surface: rgba(var(--paper-rgb), .045);
  --surface-2: rgba(var(--paper-rgb), .075);
  --surface-hover: rgba(var(--paper-rgb), .12);
  --border: rgba(var(--paper-rgb), .10);
  --line: rgba(var(--paper-rgb), .08);
  --text-2: rgba(var(--paper-rgb), .64);
  --muted: rgba(var(--paper-rgb), .42);
  --track: rgba(var(--paper-rgb), .08);
  --accent-soft: rgba(var(--accent-rgb), .14);
  --accent-line: rgba(var(--accent-rgb), .45);

  --radius-panel: 36px;
  --radius-card: 28px;
  --radius-inner: 22px;
  --shadow-inset: inset 0 1px 0 rgba(var(--paper-rgb), .06);
  color-scheme: dark;
}
html, body { background: var(--ink); color: var(--paper); }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
::selection { background: var(--accent); color: var(--ink); }
.glass { background: var(--surface); border: 1px solid var(--border); box-shadow: var(--shadow-inset);
         -webkit-backdrop-filter: blur(24px); backdrop-filter: blur(24px); }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition: none !important; animation: none !important; } }
```

Expose the tokens to Tailwind v4 through `@theme` (`--color-ink`, `--color-paper`, `--color-accent`, `--color-surface`, …), so classes like `bg-ink text-paper border-[var(--border)]` work.

There is no light theme. The product is dark-only by design.

### 6.2 Fonts (`next/font/google`)
- `Playfair_Display` (500, 600, 700) → `--font-display`. Use it for page titles, section headings, KPI numbers and the logo wordmark.
- `Plus_Jakarta_Sans` (400, 500, 600, 700) → `--font-sans`. Use it for UI and body text.
- `Noto_Sans_Devanagari` and `Noto_Serif_Devanagari` (400–700) as fallbacks. When the locale is `hi`, put the Devanagari font **first** in each stack.
- Eyebrow: 11–12 px, weight 600, uppercase, `letter-spacing: .22em`, gold, preceded by a 28×1 px gold line. In Hindi, no uppercase and letter-spacing `.04em`.

### 6.3 Components — `apps/web/src/components/ui`
Build these, each with typed props, keyboard support and an EN/HI-safe layout:

| Component | Spec |
|---|---|
| `Button` | variants `primary` (gold bg, ink text), `secondary` (surface-2 + border), `ghost`, `danger-outline`; sizes `md` (44 px) and `lg` (52 px); fully rounded; `loading` state |
| `IconButton` | 44 px circle, surface-2, border; `aria-label` required by type |
| `GlassCard` / `Panel` | radius 28 / 36, padding 24, `.glass` |
| `Eyebrow`, `PageHeader` | eyebrow + Playfair H1 (clamp 30–44 px) + actions slot |
| `KpiTile` | label, big Playfair number, delta text, 6 px progress bar; `highlight` variant = gold-tint bg + gold border + gold number |
| `StatusBadge` | maps statuses: COMPLETED/ACKNOWLEDGED/GRANTED = solid gold; IN_PROGRESS/AWAITING_SYSTEMS/VERIFYING/SENT = gold tint + outline; NEW/PENDING = surface-2; REJECTED/FAILED/WITHDRAWN/OVERDUE = outline + `!` icon |
| `SlaCountdown` | "Due in 3 d", "Due today", "Overdue 2 d"; gold when < 25% left |
| `Tabs` / `SegmentedControl` | pill tabs; active = gold tint + gold outline + gold text |
| `DataTable` | TanStack Table: sortable headers, row hover, server pagination, empty state, skeleton rows; wrapped in `overflow-x:auto` with `min-width` |
| `FilterBar` | search input + selects + date range; wraps on mobile |
| `Drawer`, `Modal`, `ConfirmDialog` | focus trap, Esc, glass |
| `Field`, `Input`, `Textarea`, `Select`, `Switch`, `Checkbox`, `DateInput` | label + hint + error, 44 px height, gold focus |
| `Timeline` | vertical, gold dots for milestones, quiet dots for notes |
| `Toast` | bottom-right, glass |
| `EmptyState`, `Skeleton`, `Avatar` (initials; tones paper / surface / gold-tint) | |
| `LanguageSwitch` | EN / हिं segmented pill; writes cookie `NEXT_LOCALE` and refreshes |
| `Charts` (Recharts) | line/area/bar/donut with gold primary series, `--paper` at 55% for the secondary series, `--line` grid, gold tooltips; legends below on mobile |

Icons: `lucide-react` at stroke 1.6. Never emoji.

### 6.4 App shell (all `/app/*` pages)
- **Top bar** (glass pill, sticky top 16 px): logo mark (gold-outlined circle + shield icon) + wordmark in Playfair, tenant name chip, global search (requests/principals for DPO; hidden for others), notifications bell with gold dot, LanguageSwitch, avatar menu (profile, language, logout).
- **Left rail** (glass, 64 px, icons + tooltips) on ≥ 1024 px. At 760–1023 px it collapses to icons only. Below 760 px it becomes a horizontal scrolling bar under the top bar. The active item is a solid gold circle with an ink icon.
- **Content:** max-width 1440 px, padding 24 px (16 px on mobile), `gap: 22px` between sections.
- **Background:** two fixed blurred radial glows (`rgba(198,161,91,.07)` top-right, `.04` bottom-left), `pointer-events:none`, clipped so they never cause horizontal scroll.
- Role decides the rail items (section 7).

### 6.5 Responsive rules
- Breakpoints: 360, 640, 760, 1024, 1280, 1440.
- KPI rows: `grid-template-columns: repeat(auto-fit, minmax(210px, 1fr))`.
- Two-column layouts stack below 1024 px. Tables scroll inside their card. Filter bars wrap. Dialogs become full-screen sheets below 640 px.
- **Test:** at 360 px, `document.documentElement.scrollWidth === 360` on every page (Playwright).

---

## 7. Web app — routes and screens

All `/app/*` routes require a session. `middleware.ts` redirects to `/login` if `float_at` is missing. The client fetches `/auth/me` once (React Query) and gates pages by role through `<RequireRole roles={[…]}>`. A wrong role redirects to that role's home. `/app` redirects to the role home: SUPER_ADMIN → `/app/platform`, ADMIN → `/app/admin`, CXO → `/app/cxo`, GRIEVANCE_OFFICER → `/app/dpo`.

API client (`lib/api.ts`): `fetch` with `credentials: 'include'`. On a 401 it calls `/auth/refresh` once and retries. Errors show as a toast.

### 7.1 Public
| Route | Screen |
|---|---|
| `/` | **Landing page.** Port `../dpdp-landing/index.html` exactly if present; otherwise build it to this spec: sticky glass nav (Why, Features, How it works, DPDP timeline, EN/हिं, "Book a demo"); hero with eyebrow "DPDP Act 2023 · Rules 2025", H1 "DPDP compliance, *on autopilot.*" (italic gold), lede, 2 CTAs, live countdown of days to 13 May 2027 (IST), dashboard preview card labelled "Sample data"; "Why companies pay" (₹250 Cr max penalty, 72 hrs breach report, May 2027 full obligations; Without/With comparison); 8 feature cards (copy from README §1, EN + HI); How it works (3 steps); timeline (Nov 2025, Nov 2026, 13 May 2027 highlighted); CTA band; footer with "not legal advice" note. **Silk background** in the hero: a React client component porting the React Bits "Silk" fragment shader to raw WebGL (uniforms uTime, uColor = gold × 0.42, uSpeed 4, uScale 1, uRotation 0.35, uNoise 1.2), with a fade to ink at the bottom. It pauses when offscreen and draws a static frame under reduced motion. **AOS** (`aos@2.3.4`) fade-up on section heads and staggered cards, `once: true`, duration 800. |
| `/login` | Centered glass card: Playfair "Sign in", email, password, primary button, error state. On success → `/app`. Shows seeded demo logins below the form only when `NODE_ENV !== 'production'`. |
| `/widget-demo` | Demo shop embedding the widget (section 5). |

### 7.2 SUPER_ADMIN — `/app/platform`
Rail: Overview · Tenants · Settings.

| Route | Screen |
|---|---|
| `/app/platform` | KPI tiles (tenants active/suspended, principals, consent events 30d, requests 30d, webhook success %); "Tenants created per month" chart |
| `/app/platform/tenants` | DataTable (name, slug, plan, status, users, created); "New tenant" drawer (name, slug, admin name, admin email); row actions: suspend/activate, change plan |
| `/app/platform/tenants/[id]` | Tenant summary (counts only, no PII), status, plan, admin contacts |

### 7.3 ADMIN — `/app/admin`
Rail: Overview · Users · Purposes · Notices · Systems · Integrations · SLA rules · Branding · Audit.

| Route | Screen |
|---|---|
| `/app/admin` | Counts only: users by role, purposes, notices (EN/HI published), API keys, webhook health; "Setup checklist" card (create purpose → publish EN + HI notice → map systems → create API key → add webhook → embed widget), each linking to its page and ticked automatically when done |
| `/app/admin/users` | Table (name, email, role, status, last login); invite drawer; change-role select; deactivate with confirm |
| `/app/admin/purposes` | Card grid per purpose (name EN/HI, key, data categories as chips, retention, essential flag, mapped systems); create/edit drawer; system mapping multi-select with per-system categories |
| `/app/admin/notices` | Per purpose: EN and HI columns showing the published version and drafts; editor with markdown textarea + live preview in widget style; publish with confirm ("Published notices can't be edited") |
| `/app/admin/systems` | Table of connected systems (name, type, owner team/email, webhook); create/edit |
| `/app/admin/integrations` | **API keys** (prefix, kind, created, last used, revoke; the create modal shows the full key once with a copy button and a warning); **Webhooks** (url, events, success % 24 h, active; create shows the secret once; "Send test"; deliveries table with status, code, attempts); **Embed snippet** with copy button, pre-filled with tenant slug + publishable key prefix |
| `/app/admin/sla` | Editable table: request type → due days, reminder %; a note that values must be confirmed with legal counsel |
| `/app/admin/branding` | Brand name, logo URL, accent colour (default gold), support email, DPO name/email, default language; live preview of the portal header |
| `/app/admin/audit` | Config/user audit events table; "Verify integrity" button → result banner (ok / first broken id) |

### 7.4 CXO — `/app/cxo` (read-only: render no action buttons)
Rail: Overview · Consents · Requests · Breaches · Risks · Reports.

| Route | Screen |
|---|---|
| `/app/cxo` | Date-range SegmentedControl (30d / 90d / 12m). KPI row: Active consents (highlight), Withdrawals, Requests received, Closed, Pending, SLA met %, Overdue, Open breaches. Charts: requests received vs closed per week (line), consents by purpose (stacked bar granted/withdrawn), requests by type (bar), channel split (donut). "Overdue requests" mini-table. "Open breaches" card with 72 h countdown. |
| `/app/cxo/consents` | Ledger table (masked principal, purpose, action, channel, notice version, time); filters; row → read-only principal drawer with an "Unmask" button that requires confirmation and is audited |
| `/app/cxo/requests` | Requests table (code, type, status, received, due/SLA, assignee); row → read-only detail drawer (timeline, tasks, messages without the composer) |
| `/app/cxo/breaches` | Breach list + read-only detail |
| `/app/cxo/risks` | Risk list from `/reports/risks`, grouped, each with a count and a short "why it matters" line |
| `/app/cxo/reports` | Export form: type, format (CSV/PDF), range → download; list of recent exports in this session |

### 7.5 GRIEVANCE_OFFICER / DPO — `/app/dpo` (the main working area)
Rail: Overview · Requests · Consent ledger · Templates · Breaches · Reports · My activity.

| Route | Screen |
|---|---|
| `/app/dpo` | "My day": KPI tiles (assigned to me, due today, overdue, unassigned, awaiting systems); "Due soon" list with SlaCountdown; "Recent consent withdrawals"; quick links |
| `/app/dpo/requests` | Queue: tabs All / Assigned to me / Unassigned / Overdue / Closed; filters (type, status, due, search by code/email); table with code, principal, type, status badge, SLA countdown, assignee, received; bulk assign |
| `/app/dpo/requests/[id]` | Two columns (stacked on mobile). **Left:** header (code, type, status, SLA), principal card (name, email, phone, verified badge, link to consent history), request details/payload, **System tasks** (one row per system: action, status, acknowledged time, manual "Mark done" / "Mark failed"), **Conversation** (messages + internal notes visually distinct: notes have a dashed border and a "Internal" tag). **Right:** action panel: Verify identity, Assign (select), Route to systems, reply composer (template picker filtered by type + language → fills the editor with rendered text → editable → Send), Complete / Reject (reject requires a reason; complete warns if tasks are unacknowledged); full audit timeline at the bottom. |
| `/app/dpo/consents` | Full ledger (unmasked), filters, principal search; principal drawer with per-purpose state, event history, receipts (download JSON), "Raise request on behalf" button (creates a request with channel DASHBOARD, recorded in the audit) |
| `/app/dpo/templates` | Grid by request type × outcome × language; editor with merge-field chips that insert `{{…}}`; preview against a chosen request |
| `/app/dpo/breaches` | List (code, title, status, discovered, Board deadline countdown) + "Report a breach" drawer |
| `/app/dpo/breaches/[id]` | Header with large 72 h countdown (gold when over 24 h left, outline-warning under 24 h, "Deadline passed" after), details form, status stepper (Open → Contained → Board notified → Principals notified → Closed), **Drafts** tab (Board intimation + principal notice, EN/HI, "Generate draft" then edit then save), **Notify** tab (choose all affected / selected principals → send; shows sent count), **Timeline** tab with notes |
| `/app/dpo/reports` | Same export as CXO |
| `/app/dpo/activity` | Own audit events |

### 7.6 Data Principal portal — `/p/[tenant]` (separate layout, mobile-first)
The layout uses tenant branding (logo, brand name, accent from `accentHex`, defaulting to gold). There is no left rail. It has a top bar and bottom tab bar on mobile, and a top bar with tabs on desktop. The footer shows the DPO contact and "You can also complain to the Data Protection Board of India".

| Route | Screen |
|---|---|
| `/p/[tenant]` | Welcome: tenant name, what this portal is for (3 bullets), email field → "Send code"; OTP step (6 boxes, resend after 30 s); LanguageSwitch |
| `/p/[tenant]/home` | Greeting, summary cards: consents active / withdrawn, open requests, nominee set or not; quick actions for the 5 rights |
| `/p/[tenant]/my-data` | Per purpose card: purpose, why we process it, data categories (chips), who receives it (system names), how long we keep it (retention), consent status |
| `/p/[tenant]/consents` | Toggle list per purpose (essential = locked "Required for service"); withdrawing opens a confirm dialog explaining the effect; success toast with receipt id |
| `/p/[tenant]/rights` | **Tabs:** *Access information* (one-click request + what you'll receive), *Correction & erasure* (choose correct / complete / update / erase; fields for which data and the new value; erase shows the impact warning), *Grievance* (subject, description, optional related request), *Nominate* (name, relation, contact; shows the current nominee), *Withdraw consent* (links to `/consents`). Each submit → confirmation screen with request code and expected response date. |
| `/p/[tenant]/requests` | List with status badges; detail shows a timeline and replies from the officer (no internal notes) |

---

## 8. Internationalisation
- **Web:** `next-intl` without locale routing. The locale lives in the `NEXT_LOCALE` cookie (`en` default, `hi`). `messages/en.json` and `messages/hi.json` contain all strings, namespaced by area (`common`, `nav`, `landing`, `auth`, `admin`, `cxo`, `dpo`, `portal`, `status`, `requestType`, `errors`).
- **Enum labels** (request types, statuses, channels) are translated in both languages, e.g. `ERASURE` → "Erasure" / "डेटा हटाना", `GRIEVANCE` → "Grievance" / "शिकायत", `ACCESS` → "Access information" / "जानकारी प्राप्त करना", `CORRECTION` → "Correction" / "सुधार", `COMPLETION` → "Completion" / "पूर्णता", `UPDATING` → "Updating" / "अद्यतन", `NOMINATION` → "Nomination" / "नामांकन", `WITHDRAWAL` → "Consent withdrawal" / "अनुमति वापसी".
- **Dates:** `Intl.DateTimeFormat(locale, { timeZone: 'Asia/Kolkata' })`. Numbers use the Indian grouping (`en-IN`, `hi-IN`).
- **API emails and templates:** EN + HI, chosen by `preferredLang`.
- **Widget:** its own small EN/HI dictionary.

---

## 9. Seed data (`apps/api/prisma/seed.ts`, idempotent, deterministic via a fixed faker seed)

- Password for all internal users: `Float@2027` (bcrypt, cost 12).
- **SUPER_ADMIN:** `super@float.local` (Platform Owner).
- **Tenant** `acme`: "Acme Retail Pvt Ltd", brandName "Acme Retail", DPO "Priya Sharma" `dpo@acme.test`, supportEmail `privacy@acme.test`.
  - Users: `admin@acme.test` (Arjun Mehta, ADMIN), `cxo@acme.test` (Neha Kapoor, CXO), `dpo@acme.test` (Priya Sharma, GRIEVANCE_OFFICER), `dpo2@acme.test` (Rahul Verma, GRIEVANCE_OFFICER).
  - Purposes (EN + HI names, descriptions and categories):
    - `order_fulfilment` (essential; name, phone, address; 730 days)
    - `marketing` (email, phone, purchase history; 365 days)
    - `analytics` (device info, usage events; 180 days)
    - `personalisation` (purchase history, preferences; 365 days)
  - Published notice v1 in EN and HI for every purpose, plus a DRAFT v2 for `marketing` in EN only (this demonstrates the "missing Hindi" risk).
  - Systems: "Salesforce CRM" (CRM, Sales team), "Orders DB" (DATABASE, Engineering), "Mailchimp" (EMAIL, Marketing). Map them to purposes sensibly.
  - SLA rules: 30 days for every type (marked "confirm with counsel" in the UI).
  - Templates: an ACCEPT and a REJECT template for each request type in EN and HI (32 total), plus an INFO "We received your request" template in EN and HI.
  - API keys: publishable `pk_test_acme_demo_000000000000000000` and secret `sk_test_acme_demo_000000000000000000`. Store them hashed, but print them in the seed output and put them in `.env.example` as `DEMO_PK` / `DEMO_SK` so the widget demo works.
  - Webhook endpoint `http://localhost:4000/dev/webhook-sink` (add a dev-only controller that logs and returns 200; disabled in production), subscribed to all events.
  - **Principals:** 200 with Indian names. One is `riya@example.com` (Riya Singh, preferred `hi`) with a full history.
  - About 600 consent events over the last 120 days, about 12% withdrawals, with ConsentState consistent with the events.
  - **Requests:** 40 across all types and statuses, with realistic messages, tasks and audit timelines. Include: 5 overdue, 6 due within 3 days, 8 unassigned, 4 awaiting systems, 12 completed, 3 rejected. Riya has 2 requests: one completed ACCESS and one in-progress ERASURE.
  - **Breach:** 1 OPEN, discovered 30 hours ago, "Misconfigured storage bucket exposed order invoices", 1,240 principals, categories name/address/order details. Also 1 CLOSED breach from 3 months ago.
- **Second tenant** `zenith` ("Zenith Health Clinics") with an admin `admin@zenith.test` and 20 principals, used to prove tenant isolation.
- Write all audit events through `AuditService` so the hash chain is valid. `POST /audit/verify` must return `ok: true` after seeding.

---

## 10. Security requirements (mandatory)
- Hash passwords with bcrypt (cost 12). Lock an account after 10 failed logins for 15 minutes.
- Access tokens last 15 minutes. Refresh tokens rotate on use and are revoked on logout. Reusing a revoked refresh token revokes all of that user's tokens.
- httpOnly cookies, `SameSite=Lax`, `Secure` in production. Add a CSRF double-submit token header (`x-csrf-token`) on state-changing internal requests.
- `helmet` on the API. Set a CSP in Next.js headers: self, Google Fonts, and the API origin.
- Tenant isolation as in section 3, with tests.
- Encrypt PII fields with AES-256-GCM (random IV per value; store `iv:tag:ciphertext` base64).
- API keys and refresh tokens are stored as sha256 hashes only. Webhook secrets are encrypted.
- OTP: 6 digits, hashed, expires in 10 minutes, 5 attempts, resend cooldown 30 s, generic responses.
- Never log PII. A pino logger with redaction for `email`, `phone`, `password`, `authorization`, `cookie` and `x-api-key`.
- Every write is audited. The audit is insert-only and hash-chained, and there are no delete endpoints for consent or audit.
- Validate all input. Escape template merge values. Use `rel="noopener"` on external links.

---

## 11. Testing

**API (Jest + supertest, against a test database `float_test`, reset per run)**
- Auth: login, refresh rotation, logout, lockout.
- RBAC matrix: one parametrised test per row of the section 3 table.
- **Tenant isolation:** Zenith admin → Acme resources returns 404.
- **Admin no-PII:** every ADMIN endpoint response JSON contains no `@` inside email-shaped strings and no 10-digit phone numbers.
- Consent: granting, then withdrawing, gives the correct ConsentState, one webhook delivery enqueued per subscribed endpoint, and tasks for mapped systems.
- Requests: create via portal → route → ack via `/v1` → complete. Check status transitions, messages and audit entries.
- Reject without a reason returns 400.
- Breach: `boardDueAt = discoveredAt + 72h`; drafts are generated.
- Audit chain: verify is ok; manually tampering one row in the test makes verify report that id.
- Webhook dispatcher: a 500 response schedules a retry at +1 min; 7 failures make it DEAD and the task FAILED.

**Web (Vitest + Testing Library):** StatusBadge mapping, SlaCountdown text, RequireRole redirects, LanguageSwitch.

**E2E (Playwright, against `pnpm dev` with a seeded database):**
1. Landing loads, EN → हिं toggle changes the H1, and the countdown shows a number.
2. Each demo user logs in and lands on the right home. A CXO page has no action buttons. The Admin users page shows no principal data.
3. DPO opens an overdue request → assigns to self → routes → marks tasks done → replies with an EN template → completes. Status shows Completed.
4. Portal: `riya@example.com` → read the OTP from the Mailpit API (`http://localhost:8025/api/v1/messages`) → withdraws marketing consent → the CXO consent ledger shows the withdrawal → a delivery appears in Admin › Integrations.
5. Widget demo: banner shows → "Reject all" → reload → no banner → "Manage preferences" → enable analytics → `float:consent` reflects it.
6. DPO reports a breach → the countdown shows about 72 h → generate drafts → mark Board notified.
7. Responsive: for `/`, `/app/cxo`, `/app/dpo/requests`, `/app/dpo/requests/[id]` and `/p/acme/rights` at 360×800, `scrollWidth === 360`.

---

## 12. Build order (phases) — run checks after each

1. **Scaffold:** monorepo, configs, docker-compose, `.env.example`, root scripts, Tailwind preset with tokens, fonts, `globals.css`. `pnpm dev` boots both apps.
2. **Database:** Prisma schema (section 2), first migration, `PrismaService`, `CryptoService`, `AuditService` with hash chain + tests.
3. **Auth & RBAC:** internal auth, guards, `/auth/me`, tenant scoping, throttling, helmet, CSRF. Tests.
4. **Admin domain:** users, purposes, notices, systems, API keys, webhooks, SLA, branding, admin overview. Tests.
5. **Consents + Public API v1 + webhook dispatcher.** Tests.
6. **Requests, templates, portal API, SLA scanner, mail.** Tests.
7. **Breaches + breach clock.** Reports (KPIs, trends, breakdown, risks, CSV/PDF export). Audit verify/evidence. Platform module. Tests.
8. **Seed** (section 9). Verify `POST /audit/verify` returns ok.
9. **Web foundation:** UI components (§6.3), app shell (§6.4), API client, auth flow, i18n, RequireRole.
10. **Web screens:** platform → admin → cxo → dpo → portal (section 7), all wired to the API.
11. **Widget** + `/widget-demo`.
12. **Landing page** with Silk + AOS.
13. **Tests:** web unit + Playwright E2E (section 11). Fix until green.
14. **Polish:** empty states, loading skeletons, error toasts, focus states, Hindi review of every screen, 360 px pass, Lighthouse ≥ 90 for accessibility on `/`, `/login` and `/p/acme`.
15. Update `README.md` if anything changed, and write `DECISIONS.md`.

---

## 13. Definition of Done
- [ ] `docker compose up -d && pnpm install && pnpm db:migrate && pnpm db:seed && pnpm dev` works on a clean machine with Node 20 + Docker.
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm test:e2e` all pass.
- [ ] All 5 demo logins work and land on their own dashboards. Each dashboard shows real seeded data.
- [ ] The Admin can never see personal data. The CXO sees masked data and has no action buttons. Only the Grievance Officer can act.
- [ ] The full request lifecycle works end to end (portal → queue → route → system ack via `/v1` → reply → complete), and the principal sees the reply in the portal and by email (Mailpit).
- [ ] Withdrawing consent from the widget or portal updates the ledger, fires a signed webhook (visible in deliveries and the dev sink log) and is audited.
- [ ] The breach workflow works with a 72 h countdown, EN/HI drafts and principal notification.
- [ ] `POST /audit/verify` returns `ok: true`. Tampering is detected in tests.
- [ ] The whole UI is available in English and Hindi, with Devanagari fonts in Hindi.
- [ ] The design matches section 6 (gold theme, glass, Playfair headings). No page scrolls horizontally at 360 px.
- [ ] The widget is under 30 KB gzipped, keyboard accessible, and has equal-weight Accept / Reject.
- [ ] The landing page has the Silk background, AOS animations and the EN/HI toggle, and respects reduced motion.
- [ ] Swagger at `/docs` documents every endpoint.
- [ ] `README.md` is accurate. `DECISIONS.md` lists any choices made beyond this plan.
