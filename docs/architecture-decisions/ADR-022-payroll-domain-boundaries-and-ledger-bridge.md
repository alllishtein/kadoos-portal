# ADR-022 — Payroll domain boundaries and ledger bridge

**Status:** Accepted  
**Date:** 2026-07-17  
**Code written:** P1 Foundation + P2 Payroll Engine + **P3 Approval Workflow** (P4–P5 remain planned)

---

## Context

Finance Phase 1 provides a manual income/expense ledger (`Transaction`, `TransactionSource.MANUAL`, `ExpenseCategory.STAFF_SALARY`). The product needs structured payroll (periods, compensation, advances, pay runs) without becoming a full ERP or double-entry general ledger.

Notifications N1–N4 are complete; payroll emits follow Option A (`safeEmitNotification` after domain TX).

---

## Decision

1. **Payroll is a separate bounded context** under `lib/services/payroll/**`. It owns periods, employee payroll profiles, compensation master data, advances, runs/lines, and (later) posting.

2. **Ledger bridge, not replacement:** Payroll posts to existing `Transaction` rows on **pay** only (P4). Until P4, no `TransactionSource.PAYROLL` and no `payrollRunId`.

3. **EMPLOYEE is a capability, not a Role:** Payslip self-service (P5) uses `EmployeeProfile` linked to any staff `User`. Roles: `HR_MANAGER`, `FINANCE_MANAGER`.

4. **Snapshot lines after generation (P2):** Compensation is master data; run lines freeze values. Immutable after `LOCKED` (P3).

5. **Phased delivery:**
   - **P1 Foundation** — profiles, compensation, advances, periods ✅
   - **P2 Payroll Engine** — generate runs/lines + admin UI ✅
   - **P3 Approval Workflow** — review → approve → lock → void/reopen ✅
   - **P4 Accounting Integration** — pay posts aggregate expense; idempotent `payrollRunId`
   - **P5 Reporting & Exports** — summaries, payslips, CSV

6. **Additive migrations only.** No rewrite of Finance Phase 1.

7. **Idempotent pay (P4):** `@unique` on `Transaction.payrollRunId`; one aggregate `STAFF_SALARY` expense per run (net cash out unless stakeholder changes).

8. **Void after pay:** Follow ADR-017 — void linked transaction(s); payroll run → `VOIDED`. Reopen does not un-void ledger.

### Decisions locked in P2 (formerly open questions)

| # | Question | Decision |
|---|----------|----------|
| Q1 | Jalali vs Gregorian period key? | **`year`/`month` = Jalali business keys.** `startDate`/`endDate` are authoritative UTC bounds for eligibility. |
| Q4 | Tax/insurance automation? | **Manual deduction components** (`TAX`, `INSURANCE`, `OTHER_DEDUCTION`) + line adjustments + **no-op extension hook**. No Iranian statutory formulas in v1. |
| Q5 | Contractors / external engineers? | **Excluded.** Only `EmployeeProfile.isPayrollActive === true` participates. |

### Still open (P4+)

| # | Question |
|---|----------|
| Q2 | Post **net** vs **gross** on pay? |
| Q3 | Aggregate vs per-employee `Transaction` rows after P4 metrics? |

---

## Alternatives considered

| Alternative | Why rejected |
|-------------|--------------|
| Extend only `Transaction` with employee FKs | No period/run lifecycle; weak compensation history |
| Full double-entry GL in portal | Out of scope; high cost; ADR non-goal |
| Per-employee ledger rows on pay (v1) | Deferred; aggregate post simpler for P4 |
| `EMPLOYEE` as Prisma `Role` | Conflicts with operational roles (inspector, accountant) |
| Calculate Iranian tax/insurance in P1/P2 | Premature; snapshot + manual components first |

---

## Consequences

### Positive
- Clear module boundary; finance manual flows unchanged
- Roles align HR vs finance duties
- Late ledger coupling reduces risk of double-pay bugs until P4

### Negative / trade-offs
- Temporary dual path: manual `STAFF_SALARY` txs vs future payroll posts
- Advance balances not mutated on generate (settle in later phases)

### Implications for implementers
- Do **not** alter `TransactionSource` until P4
- Services authorize; UI hide is not security
- P3 must extend `PayrollRunStatus` additively

---

## Non-goals

- Full ERP / chart of accounts / journal entries
- FarazSMS / IPPanel / notification N4b
- Automatic backfill of historical `STAFF_SALARY` into payroll lines
- Contractor fee automation (`LICENSE_SCORE_*`) inside payroll
- PDF payslips in P1–P2
- Middleware role matrices

---

## P2 scope (shipped)

**In:**
- Enums: `PayrollRunStatus` (DRAFT, GENERATED), `PayrollRunEventType`, line item kind/source; deduction component types; `PAYROLL` / `PAYROLL_GENERATED`
- Models: `PayrollRun`, `PayrollLine`, `PayrollLineItem`, `PayrollRunEvent`
- Services: calc + runs + notify
- APIs + actions + admin UI under `/admin/payroll/runs`

**Out (was P3+):** approval/lock/void/reopen → now P3; ledger posting, reports, payslips remain P4–P5

---

## P3 scope (shipped)

**In:**
- Statuses: `IN_REVIEW`, `APPROVED`, `LOCKED`, `VOIDED` (+ reject returns to `GENERATED`)
- Events: `SUBMITTED_FOR_REVIEW`, `APPROVED`, `REJECTED`, `LOCKED`, `VOIDED`, `REOPENED`
- Actor/timestamp fields on `PayrollRun`; `transitions.ts` SSoT
- Workflow services + APIs/actions + run detail UI
- Line immutability once ≥ `IN_REVIEW`; `PAYROLL_APPROVED` notify

**Out (P4+):**
- `TransactionSource.PAYROLL`, pay posting, reports, employee payslip self-service
