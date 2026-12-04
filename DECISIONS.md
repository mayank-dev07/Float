# DECISIONS

Choices made beyond (or differing from) PLAN.md.

- **npm workspaces instead of pnpm + Turborepo.** pnpm is not installed on this machine; root scripts delegate with `npm run -w`.
- **No Docker.** Postgres/Mailpit are not available yet, so the backend is scaffolded but not run. Node 24 is used (engines `>=20`).
- **Scope of this pass:** the Next.js frontend, plus a NestJS scaffold (Prisma schema from §2 verbatim, `PrismaService`, `CryptoService`, hash-chained `AuditService`, Swagger/helmet/CORS/validation bootstrap, `/health`). Auth, domain modules, jobs, widget, portal and the seed are not built yet.
- **Mock mode.** `NEXT_PUBLIC_USE_MOCKS=1` (set in `apps/web/.env.local`) serves demo data from `src/lib/mock.ts` and fakes login via a `float_at` cookie so the UI runs without the backend. Set it to `0` to call the real API. Response shapes mirror the planned API.
- **README.md was missing**, so landing copy (8 features, EN + HI) was written from PLAN.md.
- **DataTable** uses a small in-house sortable table rather than TanStack Table for now.
- **Demo logins:** only the four internal seed users; `dpo2@acme.test` and `admin@zenith.test` come with the real seed.
- Audit chain hashing lives in `AuditService.computeHash` as a static so tests and `verify` share it.
- **Role dashboards (demo).** `SUPER_ADMIN` is used as the Data Principal portal (user decision); the tenants page is no longer in the sidebar. Dashboards read and write `src/lib/store.ts` (dummy data in localStorage), not the API, so they need rewiring when the backend exists.
