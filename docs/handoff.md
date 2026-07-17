# Kadoos Portal — AI / Developer Handoff

> Companion docs: `project-spec.md`, `progress.md`, `implementation-plan.md`, `architecture-decisions.md`, ADR-022, `payroll-p2-implementation-checklist.md`.

**Last updated:** 2026-07-17  
**Codebase root:** `/Users/Alllishtein/Desktop/project/kadoos-portal`

---

## Current status

| Area | Status |
|------|--------|
| Notifications N1–N4 | COMPLETE |
| **Payroll P1** | **COMPLETE** |
| **Payroll P2** | **COMPLETE** (schema, engine, APIs, notify, admin UI) |
| Payroll P3–P5 | **PLANNED · CODE WRITTEN: NO** |

---

## Payroll P2 — what shipped

```
lib/services/payroll/calc/**
lib/services/payroll/runs/**
lib/services/payroll/notify.ts
app/api/admin/payroll/runs/**
lib/actions/payroll.ts                 # run actions
app/(app)/admin/payroll/runs/**        # UI
components/payroll/run-*.tsx, line-*.tsx, new-run-form.tsx
```

**Admin paths:** `/admin/payroll/runs`, `/new`, `/[id]`  
**Roles:** generate/adjust = SUPER_ADMIN + HR_MANAGER; FINANCE_MANAGER + ACCOUNTANT read-only.

**Do not implement next unless starting P3:** approval statuses beyond DRAFT/GENERATED, lock, pay, `TransactionSource.PAYROLL`, reports, payslips.

---

## Next coding milestone: P3

Approval workflow: `GENERATED → IN_REVIEW → APPROVED → LOCKED` (+ reject, void, reopen). See `docs/implementation-plan.md`.

---

## Rules

1. Follow ADR-022.  
2. Additive migrations only.  
3. Option A notifications for new payroll events.  
4. Commit only when asked.  
5. Do not start P4–P5 until prior phase exit criteria pass.
