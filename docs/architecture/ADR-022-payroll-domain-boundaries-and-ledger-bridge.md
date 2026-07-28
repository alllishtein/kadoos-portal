# ADR-022 — Payroll domain boundaries and ledger bridge

**Status:** Accepted  
**Date:** 2026-07-17  
**Code written:** Payroll **P1–P5 COMPLETE**

---

## Context

Finance Phase 1 provides a manual income/expense ledger (`Transaction`, `TransactionSource.MANUAL`, `ExpenseCategory.STAFF_SALARY`). The product needs structured payroll (periods, compensation, advances, pay runs) without becoming a full ERP or double-entry general ledger.

Notifications N1–N4 are complete; payroll emits follow Option A (`safeEmitNotification` after domain TX).

---

## Decision

1. **Payroll is a separate bounded context** under `lib/services/payroll/**`. It owns periods, employee payroll profiles, compensation master data, advances, runs/lines, and (later) posting.

2. **Ledger bridge, not replacement:** Payroll posts one aggregate `Transaction` on **pay** only. P4 adds `TransactionSource.PAYROLL` and unique `payrollRunId`; finance cannot manually mutate or void these rows.

3. **EMPLOYEE is a capability, not a Role:** Payslip self-service (P5) uses `EmployeeProfile` linked to any staff `User`. Roles: `HR_MANAGER`, `FINANCE_MANAGER`.

4. **Snapshot lines after generation (P2):** Compensation is master data; run lines freeze values. Immutable after `LOCKED` (P3).

5. **Phased delivery:**
   - **P1 Foundation** — profiles, compensation, advances, periods ✅
   - **P2 Payroll Engine** — generate runs/lines + admin UI ✅
   - **P3 Approval Workflow** — review → approve → lock → void/reopen ✅
   - **P4 Accounting Integration** — pay posts aggregate expense; unique `payrollRunId` ✅
   - **P5 Employee Self-Service & Reporting** — PAID-only portal, private PDF
     payslips, employee notification, summaries, advance register, CSV ✅

6. **Additive migrations only.** No rewrite of Finance Phase 1.

7. **Duplicate-safe pay (P4):** `@unique` on `Transaction.payrollRunId`; one aggregate `STAFF_SALARY` expense per run for `PayrollRun.netTotal`. A repeated pay fails with `CONFLICT`.

8. **Void after pay:** Follow ADR-017 — atomically soft-void the linked transaction and move payroll run to `VOIDED`. `PAID` and `VOIDED` cannot reopen.

### Decisions locked in P2 (formerly open questions)

| # | Question | Decision |
|---|----------|----------|
| Q1 | Jalali vs Gregorian period key? | **`year`/`month` = Jalali business keys.** `startDate`/`endDate` are authoritative UTC bounds for eligibility. |
| Q4 | Tax/insurance automation? | **Manual deduction components** (`TAX`, `INSURANCE`, `OTHER_DEDUCTION`) + line adjustments + **no-op extension hook**. No Iranian statutory formulas in v1. |
| Q5 | Contractors / external engineers? | **Excluded.** Only `EmployeeProfile.isPayrollActive === true` participates. |

### Decisions locked in P4

| # | Question | Decision |
|---|----------|----------|
| Q2 | Post net vs gross? | **Net (`PayrollRun.netTotal`)**, representing aggregate cash out. |
| Q3 | Aggregate vs per employee? | **One aggregate transaction per payroll run.** Employee detail remains in immutable `PayrollLine` snapshots. |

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
- `TransactionSource.PAYROLL` is internal-only; manual finance APIs remain `MANUAL`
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

**Out at P3:** accounting posting and reporting; posting is now shipped in P4.

---

## P4 scope (shipped)

**In:**
- `PayrollRunStatus.PAID`, `TransactionSource.PAYROLL`, unique `Transaction.payrollRunId`
- One aggregate `EXPENSE` / `STAFF_SALARY` transaction for `netTotal`
- Finance-only pay permission; `PAYROLL_PAID` notification
- Atomic paid-run void with ADR-017 soft void
- Partial unique index allowing a replacement run after `VOIDED`
- Pay UI, paid actor/date, ledger link, and PAYROLL read-only finance UI

**Previously deferred to P5 (now shipped):**
- Reporting exports, per-employee payslips, employee self-service

---

## P5 scope (shipped)

**In:**
- Employee capability via `EmployeeProfile.userId`; own `PAID` lines only
- Payslip detail from immutable `PayrollLine` / `PayrollLineItem` snapshots
- Private lazy PDF cache via `PayslipArtifact`; authenticated owner download
- `PAYSLIP_VIEWED` / `PAYSLIP_DOWNLOADED` light audit
- `PAYROLL_PAYSLIP_READY` Option-A notification after pay
- Best-effort cached artifact deletion after paid-run void; access history kept
- Admin payroll summary, historical run, and advance recovery reports
- UTF-8 BOM CSV summary/line/advance exports; ACCOUNTANT read-only, no exports

**Out after P5:** statutory tax engine, contractor payroll, XLSX, payment
gateway/bank payout, advance balance mutation, full GL/ERP.
