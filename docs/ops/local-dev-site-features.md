# Local dev — site feature flags (`finance` / `payroll`)

> Local-environment note only — **not** a production incident and **not** part of
> the Cashflow Forecast feature (ADR-045). Documented so local setup does not
> confuse role ACL with disabled modules.

## Why this matters

Permission resolution (ADR-037) intersects each actor’s permission set with
**enabled** `SiteFeatureFlag` rows. If the `finance` (or `payroll`) flag is
`enabled = false`, FINANCE_MANAGER / ACCOUNTANT / MANAGING_DIRECTOR lose
`finance.*` / `payroll.*` even when their AppRole or legacy role map includes
those keys. SUPER_ADMIN still bypasses the feature intersection. CEO has those
keys in the system pack; the flag is what actually shows or hides the modules.

Symptom: finance pages redirect to `/dashboard` (app layout site-feature
route gate), matching admin APIs return `403 FEATURE_DISABLED`,
`hasFinanceAccess` is false, and Stage 3–style login checks look like an ACL
bug when the real cause is a disabled site feature.

## How to enable locally

1. Ensure local Postgres is up (`docker compose -f docker-compose.local-dev.yml up -d`)
   and `DATABASE_URL` uses host port **5433** (see root `README.md`).
2. Sign in as **SUPER_ADMIN**.
3. Open **امکانات سایت** → `/admin/site-features`.
4. Toggle **finance** (and **payroll** if you need payroll panels / forecast
   payroll series) to enabled, then save.

Alternatively, update `SiteFeatureFlag` in the DB (`key` = `finance` /
`payroll`, `enabled` = true). Prefer the admin UI when available.

Fresh `npx prisma db seed` may leave some flags disabled depending on seed
data — always confirm flags after seed if finance/payroll roles look denied.

## Stage 3 (ADR-045) local DB side effects (2026-07-31)

During Cashflow Forecast live verification, this machine’s local Docker DB had
`finance` and `payroll` **disabled**. The Stage 3 run:

1. **Enabled** `finance` and `payroll` flags (left enabled afterward so local
   finance work continues).
2. Assigned AppRole **`system.accountant`** to the ACCOUNTANT demo user that
   had `appRoleId = null` (so that user uses the AppRole matrix path, not only
   the legacy map).

These are **verification side effects**, not product migrations or feature
code changes. If you inspect this local DB later and see those flags on / that
AppRole link, that is why.
