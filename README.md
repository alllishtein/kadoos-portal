# Kadoos Portal

Internal ERP / CRM for **Kadoos Engineering Group** (Persian fa-IR, RTL).

Living product docs: see **[`docs/README.md`](docs/README.md)** for the folder index.
Canon: **`docs/canon/master-project-handoff.md`**, **`docs/canon/functional-usage-guide.md`**,
`docs/canon/project-spec.md`, `docs/canon/progress.md`, `docs/canon/handoff.md`,
`docs/canon/implementation-plan.md`, ADRs under `docs/architecture/`.

## Stack

- Next.js 16 (App Router) · React 19 · TypeScript
- PostgreSQL · Prisma 6
- Auth.js v5 (OTP / SMS)
- Zod · Tailwind CSS v4 · blueprint RTL UI

## Getting started

**Local Postgres port:** `docker-compose.local-dev.yml` publishes Postgres on
**host port 5433** (maps to container `5432`) so it does not clash with another
local Postgres already bound to **5432**. Prefer copying
`.env.local-dev.example` → `.env` (credentials + `localhost:5433`). Do **not**
point local Docker at `localhost:5432` unless you intentionally run a different
Postgres instance there.

```bash
docker compose -f docker-compose.local-dev.yml up -d
cp .env.local-dev.example .env
# Or: cp .env.example .env and set DATABASE_URL + AUTH_SECRET
# (local Docker DATABASE_URL must use port 5433 — see comment in .env.example)

npm install
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**Site feature flags:** After seed, confirm **finance** (and **payroll** if
needed) are enabled under `/admin/site-features`. If they are off,
FINANCE_MANAGER / ACCOUNTANT lose finance/payroll permissions even with the
correct role — see
[`docs/ops/local-dev-site-features.md`](docs/ops/local-dev-site-features.md).

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build & serve |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Prisma migrate (dev) |
| `npm run db:seed` | Seed demo users / orgs |
| `npx tsx scripts/audit-retention.ts` | AuditEvent retention (dry-run default) |

## Version

**1.0.0** — core ERP/CRM feature-complete; production-hardened and
performance-sprint complete (2026-07-18).

## Shipped modules (v1)

Authentication, Recruitment, CRM / Ticketing, Finance P1–P2, Daily Operations
P1–P5, Payroll P1–P5, Notifications N1–N4b, CRM Admin, Dashboard & Insights,
User Administration, Search & Global Audit, Global Search M0–M2.

Deferred: Global Search M3 (FTS), dashboard chart rendering, marketing site.

## Environment

See `.env.example` for database, auth, SMS (`SMS_PROVIDER`, optional
`SMS_PROVIDER_FALLBACK`), SMTP, notification dispatch (`CRON_SECRET`), storage,
and audit retention (`AUDIT_RETENTION_MONTHS`, `AUDIT_RETENTION_ACTOR_ID`).
