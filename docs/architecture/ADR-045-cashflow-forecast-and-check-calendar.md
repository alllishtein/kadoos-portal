# ADR-045 — Cashflow Forecast + Check Calendar

**Status:** Accepted (COMPLETE — backend + UI + live verify, 2026-07-31)  
**Date:** 2026-07-31  
**Scope:** Deterministic finance projections (30/60/90 + overdue), check
calendar feed, pending-check report due-date fix, dashboard teaser compose  
**Related:** ADR-017 (void), ADR-022 (payroll bridge), ADR-023 (ops calendar
pattern), ADR-025/026 (dashboard composition / charts), ADR-027 (finance
reports), ADR-042 (today-activity null-gate precedent),
`docs/features/finance/cashflow-forecast-implementation-plan.md`

## Context

Product roadmap ranks **Cashflow Forecast + Check Calendar** as post-v1 #3.
Finance already stores CHECK `checkDueDate`, irreversible voids, and report
aggregates. Payroll owns periods/runs and posts one aggregate expense on pay
(ADR-022). Ops calendar (ADR-023) proves a domain-owned Jalali calendar over
indexed rows without a shared Insights bus.

Finance P2 / ADR-027 left debt: HTML report `pendingChecks` inherited the
report `createdAt` window, so dues outside that window could vanish from the
pending list even when `getFinanceCounters` (due-date query) showed them.

## Decision

1. **Deterministic projection only.** Forecast buckets sum known future
   obligations. **No** ML/statistical forecasting, **no** recurring-category
   engine, **no** starting/running cash balance in v1.

2. **Sources**
   - Non-voided `Transaction` rows with `paymentMethod = CHECK`, bucketed by
     `checkDueDate` (INCOME → inflow, EXPENSE → outflow).
   - Payroll: soft-compose via public `listPayrollRuns` (same `Actor`). Include
     only runs in **GENERATED / IN_REVIEW / APPROVED / LOCKED** (real
     `netTotal`, not yet PAID). Anchor date = `period.endDate`. Exclude DRAFT,
     PAID, VOIDED. Advances out of scope.
   - Payroll series is **`null`** when the actor lacks `payroll.admin`
     (null-gate; never zero-fill). Empty array when readable but nothing
     qualifies.

3. **Buckets:** `overdue` (sar-resid gozashte; `date < today`), `d0_30`,
   `d31_60`, `d61_90`. Overdue is never merged into 0–30. Events beyond +90
   days are omitted from buckets.

4. **Check calendar** lives under `lib/services/financial/calendar/` mirroring
   ADR-023 (Jalali month bounds, unified event DTO, overdue panel). Does **not**
   import the Operations calendar module. Event shape:
   `{ kind: "CHECK", id, title, amount, type, checkDueDate, href, status }`
   with `status ∈ { PENDING, OVERDUE }`.

5. **Pending-check report fix (ADR-027 debt):**
   `buildPendingChecksWhere` + separate query by `checkDueDate >= today`
   (plus remaining non-date report filters). Report `createdAt` window no
   longer gates pending checks. CSV column contracts unchanged; summary CSV
   did not list pending rows.

6. **ACL:** Same as finance reports — `assertFinanceAccess`
   (`finance.read` / `finance.write`). ACCOUNTANT included. No new permission
   catalog key. Export routes (if any later) keep `finance.export`.

7. **Surface:** Primary page `/admin/financial/forecast` (Stage 2 UI).
   Dashboard overview gains optional `cashflowForecast` teaser under the
   existing finance widget gate (ADR-025 cache + null-gate).

8. **Zero schema migration.** Read/aggregation over existing
   Transaction / PayrollPeriod / PayrollRun data.

9. **Non-goals:** Merging payroll into `lib/services/financial` write paths;
   check cleared/cashed state; recurrence; advances; bank balance; chart
   library changes beyond consuming existing recharts in Stage 2 if needed.

## Consequences

- Forecast and calendar are finance-BC report projections; payroll remains a
  separate BC with soft read composition (DNA / ADR-022).
- Pending-check HTML list can grow to include older-created checks whose dues
  fall due now — intentional correction.
- Dashboard payload gains `cashflowForecast` (documented reshape; UI mounts
  in Stage 2).

## Verification

- `tsc --noEmit`, scoped eslint, `npm run build`.
- Pending checks queried by due date; other report aggregates untouched.
- Payroll series null without `payroll.admin`.
