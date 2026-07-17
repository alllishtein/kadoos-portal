# Kadoos Portal — AI / Developer Handoff

> Companion docs: `project-spec.md`, `progress.md`, `implementation-plan.md`, ADR-022, `payroll-p4-implementation-plan.md`.

**Last updated:** 2026-07-17  
**Codebase root:** `/Users/Alllishtein/Desktop/project/kadoos-portal`

---

## Current status

| Area | Status |
|------|--------|
| Notifications N1–N4 | COMPLETE |
| **Payroll P1–P4** | **COMPLETE** |
| Payroll P5 | **PLANNED · CODE WRITTEN: NO** |

---

## Payroll P4 — shipped

```
lib/services/payroll/runs/{posting,pay,void,reopen}.ts
lib/services/payroll/notify.ts                 # notifyPayrollPaid
app/api/admin/payroll/runs/[id]/pay/route.ts  # POST
lib/actions/payroll.ts                         # payPayrollRunAction
components/payroll/run-header.tsx              # pay control + paid/ledger details
components/payroll/run-events.tsx              # PAID transaction metadata
app/(app)/admin/financial/[id]/page.tsx         # PAYROLL read-only UI
components/financial/transaction-{table,panels}.tsx
```

**Pay:** `LOCKED` → aggregate `PAYROLL`/`STAFF_SALARY` tx → `PAID`.  
**Auth:** SUPER_ADMIN + FINANCE_MANAGER only (HR/ACCOUNTANT denied in service).  
**Void paid / reopen guards:** already in services; existing void/reopen routes reuse them.

**UI:** Pay appears only for SUPER_ADMIN / FINANCE_MANAGER on `LOCKED`; paid run shows actor/date and ledger link. PAYROLL finance rows are visibly read-only and cannot be edited/voided from Finance.

---

## Next coding milestone: P5 — Reporting & Exports

Plan P5 before coding: period/department summaries, employee payslips with capability-based access, CSV exports, and advance register.

---

## Rules

1. Follow ADR-022 + `docs/payroll-p4-implementation-plan.md`.  
2. Additive migrations only.  
3. Option A notifications.  
4. Commit only when asked.  
5. Do not start P5 until P4 exit criteria pass.
