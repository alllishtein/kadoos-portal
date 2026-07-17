# Kadoos Portal — AI / Developer Handoff

> Companion docs: `project-spec.md`, `progress.md`, `implementation-plan.md`, `architecture-decisions.md`, ADR-022, `payroll-p2-implementation-checklist.md`, `payroll-p3-implementation-plan.md`.

**Last updated:** 2026-07-17  
**Codebase root:** `/Users/Alllishtein/Desktop/project/kadoos-portal`

---

## Current status

| Area | Status |
|------|--------|
| Notifications N1–N4 | COMPLETE |
| **Payroll P1** | **COMPLETE** |
| **Payroll P2** | **COMPLETE** (schema, engine, APIs, notify, admin UI) |
| **Payroll P3** | **COMPLETE** (approval workflow: schema → services → APIs → UI) |
| Payroll P4–P5 | **PLANNED · CODE WRITTEN: NO** |

---

## Payroll P2 — what shipped

```
lib/services/payroll/calc/**
lib/services/payroll/runs/**
lib/services/payroll/notify.ts
app/api/admin/payroll/runs/**
lib/actions/payroll.ts
app/(app)/admin/payroll/runs/**
components/payroll/run-*.tsx, line-*.tsx, new-run-form.tsx
```

**Admin paths:** `/admin/payroll/runs`, `/new`, `/[id]`

---

## Payroll P3 — what shipped

```
prisma/migrations/20260717130000_payroll_p3_approval_workflow/
prisma/migrations/20260717140000_payroll_p3_approved_notification/
lib/services/payroll/runs/transitions.ts
lib/services/payroll/runs/{submit-for-review,approve,reject,lock,void,reopen}.ts
app/api/admin/payroll/runs/[id]/{submit-for-review,approve,reject,lock,void,reopen}/
lib/actions/payroll.ts                 # +6 workflow actions
components/payroll/run-header.tsx      # workflow buttons + reason dialogs
components/payroll/reason-prompt.tsx
components/payroll/run-status-badge.tsx
components/payroll/run-events.tsx      # P3 event types + reason/meta
```

**Lifecycle:** `GENERATED → IN_REVIEW → APPROVED → LOCKED` (+ reject → GENERATED, void terminal, SUPER_ADMIN reopen → APPROVED).  
**Immutability:** lines frozen once ≥ `IN_REVIEW` (`isPayrollRunLineImmutable`).  
**Roles:** submit = HR + admin; approve/reject/lock/void = Finance + admin; reopen = SUPER_ADMIN.  
**Notify:** `PAYROLL_APPROVED` after approve TX (Option A).

**Do not implement next unless starting P4:** `TransactionSource.PAYROLL`, pay posting, reports, payslips.

---

## Next coding milestone: P4

Accounting Integration: `payPayrollRun` posts one aggregate `Transaction` (`source=PAYROLL`, `STAFF_SALARY`) idempotently via `payrollRunId`. See ADR-022 + `docs/implementation-plan.md`.

---

## Rules

1. Follow ADR-022.  
2. Additive migrations only.  
3. Option A notifications for new payroll events.  
4. Commit only when asked.  
5. Do not start P5 until P4 exit criteria pass.
