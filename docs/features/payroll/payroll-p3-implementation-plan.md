# Payroll P3 — Approval Workflow Implementation Plan

> **Status:** COMPLETE · CODE WRITTEN: YES  
> **Date:** 2026-07-17  
> **Authority:** ADR-022 + `docs/canon/implementation-plan.md` P3 checklist  
> **Depends on:** Payroll P2 COMPLETE  
> **Out of scope (still):** financial posting, `TransactionSource.PAYROLL`, payslips, reports (P4–P5)

---

## Shipped summary

| Milestone | Delivered |
|-----------|-----------|
| M1 | Schema enums/fields + `transitions.ts` SSoT + constants/validations |
| M2 | Workflow services + immutability + `notifyPayrollApproved` |
| M3 | REST APIs + server actions |
| M4 | Run detail UI (actions, reason dialogs, badges, timeline) |

### Canonical lifecycle (as implemented)

```
DRAFT ⇄ GENERATED → IN_REVIEW → APPROVED → LOCKED → VOIDED
IN_REVIEW → GENERATED (reject + rejectionReason)
LOCKED → APPROVED (reopen, SUPER_ADMIN only)
```

**Note:** There is no standalone `REJECTED` status — reject returns to `GENERATED` with a `REJECTED` event. Event type is `SUBMITTED_FOR_REVIEW` (not `SUBMITTED`). Actor FKs (`approvedById`, `lockedById`, `voidedById`) are present on `PayrollRun`.

### Immutability

Lines/items frozen once status ≥ `IN_REVIEW` via `isPayrollRunLineImmutable` (service-enforced; UI hides adjust/reset).

### Roles

| Action | Roles |
|--------|-------|
| submit | SUPER_ADMIN, HR_MANAGER |
| approve / reject / lock / void | SUPER_ADMIN, FINANCE_MANAGER |
| reopen | SUPER_ADMIN only |
| read | + ACCOUNTANT |

### Notification

`PAYROLL_APPROVED` after approve TX (Option A): SUPER_ADMIN, HR_MANAGER, run creator (exclude actor).

---

## Next

**Payroll P4 — Accounting Integration** — see `docs/canon/implementation-plan.md` and ADR-022.
