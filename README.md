# Kadoos Portal

Internal ERP / CRM for **Kadoos Engineering Group** (Persian fa-IR, RTL).

Living product docs: **`docs/master-project-handoff.md`** (engineering handoff),
**`docs/functional-usage-guide.md`** (business usage handbook), plus
`docs/project-spec.md`, `docs/progress.md`, `docs/handoff.md`,
`docs/implementation-plan.md`, `docs/architecture-decisions.md`.

## Stack

- Next.js 16 (App Router) · React 19 · TypeScript
- PostgreSQL · Prisma 6
- Auth.js v5 (OTP / SMS)
- Zod · Tailwind CSS v4 · blueprint RTL UI

## Getting started

```bash
cp .env.example .env
# set DATABASE_URL and AUTH_SECRET

npm install
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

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
