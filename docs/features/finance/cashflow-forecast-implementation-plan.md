# Cashflow Forecast + Check Calendar — Implementation Plan (ADR-045)

**Status:** COMPLETE (2026-07-31) — backend + UI + live verify  
**ADR:** `docs/architecture/ADR-045-cashflow-forecast-and-check-calendar.md`  
**Roadmap:** `docs/canon/product-roadmap-v2-candidates.md` item #3 — **SHIPPED**

## Goals

1. Deterministic 30/60/90 (+ overdue) cashflow projection from CHECK dues and
   unpaid GENERATED+ payroll runs.
2. Finance-owned Jalali check calendar with overdue panel.
3. Fix pending-check report debt (query by `checkDueDate`).
4. Zero migration; ACCOUNTANT included via existing finance ACL.

## Non-goals

- ML / statistical forecast; recurring categories; salary advances; opening
  cash balance; merging payroll into finance services.

## Locked decisions (Stage 0)

| # | Decision |
|---|----------|
| 1 | Deterministic known obligations only |
| 2 | Fix pending checks by due date on HTML report too |
| 3 | Separate overdue bucket/panel |
| 4 | Payroll: GENERATED–LOCKED only; anchor `period.endDate`; no estimates |
| 5 | Advances out |
| 6 | No starting balance |
| 7 | ACL = finance reports (ACCOUNTANT in) |
| 8 | Soft-compose payroll public services |
| 9 | Standalone page + dashboard teaser |
| 10 | No migration |

## Stage 1 — Backend · ✅

| Deliverable | Path |
|-------------|------|
| Bucket helpers | `lib/services/financial/forecast/buckets.ts` |
| Forecast + teaser | `lib/services/financial/forecast/index.ts` |
| Calendar events/queries | `lib/services/financial/calendar/*` |
| Pending-check where | `buildPendingChecksWhere` in `reports/filters.ts` |
| Aggregate second query | `reports/aggregate.ts` |
| APIs | `GET /api/admin/financial/forecast`, `GET /api/admin/financial/calendar` |
| Dashboard compose | `overview.cashflowForecast` (teaser) |
| ADR-045 | `docs/architecture/ADR-045-*.md` |

## Stage 2 — Frontend · ✅

- Page `/admin/financial/forecast` (buckets + calendar + overdue panel).
- Ops calendar UX patterns copied (not imported from ops module).
- Dashboard teaser strip from `cashflowForecast`.
- Nav «پیش‌بینی نقدینگی»; gate with existing finance access.

## Stage 3 — Live verification · ✅ (2026-07-31)

- Seeded CHECK dues across overdue / 0–30 / 31–60 / 61–90 — observed correct.
- GENERATED run with `period.endDate` in horizon; PAID excluded; OPEN period
  without run excluded.
- Actor without payroll: `payroll` / `upcomingPayrollCount` null.
- Report pending list includes due-soon checks created outside `createdAt`
  window.
- Local feature-flag gap documented: `docs/ops/local-dev-site-features.md`.

## ACL

| Surface | Gate |
|---------|------|
| Forecast / calendar APIs | `assertFinanceAccess` (`finance.read` \| `finance.write`) |
| Payroll series inside forecast | `payroll.admin` → else `null` |
| Dashboard teaser | Finance widget (`dashboard.finance`) + same teaser null-gates |
| CSV exports | Unchanged (`finance.export`); no forecast CSV in v1 |

## Migration

**None.**
