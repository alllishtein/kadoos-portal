# Payroll P4 — Accounting Integration Implementation Plan

> **Status:** COMPLETE · CODE WRITTEN: YES  
> **Date:** 2026-07-17  
> **Authority:** ADR-022 §7–8, ADR-017, `docs/canon/implementation-plan.md` P4  
> **Depends on:** Payroll P1–P3 COMPLETE · Finance Phase 1 shipped  
> **Do not:** double-entry GL, payslips (P5), reports exports (P5), advance balance mutation, Iranian tax formulas

---

## Audit summary (read-only, 2026-07-17)

### Finance Phase 1 (as built)

| Area | Finding |
|------|---------|
| `Transaction` | Single-entry ledger; soft void via `voidedAt` / `voidedById`; no status/approval/paid fields |
| `TransactionSource` | **`MANUAL` only** — `PAYROLL` absent |
| Provenance | **No `payrollRunId`** |
| Numbering | `TRX-000001` via max+1 inside `$transaction`; unique on `transactionNumber`; **concurrent collision → 500** |
| Void | Irreversible (ADR-017); no reversal row; no unvoid |
| Approval | **None** on transactions |
| Permissions | SUPER_ADMIN / FINANCE_MANAGER / ACCOUNTANT — create/update/void equally |
| Notify | `TRANSACTION_VOIDED` only (Option A); `TRANSACTION_CREATED` catalogued but unused (ADR-020) |
| `STAFF_SALARY` | Exists; used by **manual** entries today — dual path accepted by ADR-022 |
| Currency | No DB currency field; UI labels **تومان**; payroll stores `currency = "IRR"` — **same integer unit assumed; no conversion in P4** |

### Payroll P3 (as built)

| Area | Finding |
|------|---------|
| Terminal path | `LOCKED → VOIDED`; `LOCKED → APPROVED` (reopen, SUPER_ADMIN) |
| Immutability | Lines frozen once ≥ `IN_REVIEW` |
| Period constraint | **`PayrollRun.periodId` is `@unique`** — one run per period forever |
| Ledger coupling | **None** |

### Blockers for P4

| # | Issue | Severity |
|---|--------|----------|
| B1 | No `PAYROLL` source / `payrollRunId` | Expected — additive |
| B2 | Manual create schema accepts any `TransactionSource` — spoof risk once `PAYROLL` added | Must fix in P4 |
| B3 | `LOCKED` reopen allowed; paid runs must not reopen | Transition SSoT update required |
| B4 | One run per period + void after pay traps the period | Must decide uniqueness rule |
| B5 | Numbering races under concurrent pay | Harden or accept + unique retry |

**No architecture blockers that prevent planning.** Ready to implement after decisions below are locked.

---

## Goals

1. Post a **single aggregate expense** `Transaction` when a locked payroll run is **paid**.
2. Guarantee **at-most-one** ledger row per payroll run (**duplicate-safe pay**; repeated pay returns `CONFLICT`).
3. On **void of a paid run**, void the linked transaction in the **same domain transaction** (ADR-017 semantics).
4. Keep payroll and finance modules loosely coupled: payroll owns pay/void orchestration; finance owns void primitive + reports include `source=PAYROLL`.
5. Preserve full audit via `PayrollRunEvent` + `TransactionEvent`.
6. Prevent manual finance UI/API from forging `source=PAYROLL` rows.

---

## Non-goals

- Double-entry / chart of accounts / journal lines
- Per-employee `Transaction` rows (deferred; see options)
- Payslip portal / employee self-service (P5)
- CSV/PDF payroll reports (P5)
- Mutating `SalaryAdvance.balance` on pay
- Backfilling historical manual `STAFF_SALARY` into payroll
- Automatic bank payout / payment gateway
- Reversing ledger by creating inverse income rows (“credit memo”)
- Unpay that restores a voided transaction (forbidden by ADR-017)
- Fixing finance UI تومان vs IRR labeling beyond documenting unit equivalence

---

## Architecture options considered

### A. Aggregate vs per-employee posting

| Option | Pros | Cons |
|--------|------|------|
| **A1. One aggregate expense per run** | Matches ADR-022; simple idempotency; one void; finance reports stay clean | No per-employee ledger drill-down (P5 reports cover that from `PayrollLine`) |
| A2. One transaction per employee | Fine-grained GL | N× numbering races; N× voids; explodes finance list; harder idempotency |
| A3. Aggregate + optional detail JSON | Extra complexity; still one void | Premature |

**Recommendation: A1 — one aggregate `Transaction` per `PayrollRun`.**

### B. Paid state representation

| Option | Pros | Cons |
|--------|------|------|
| **B1. New status `PAID`** (`LOCKED → PAID`) | Clear UI/SSoT; reopen trivially illegal from `PAID` | Additive enum + transition matrix change |
| B2. Keep `LOCKED` + `paidAt` | Fewer statuses | `LOCKED` means two things; reopen guard becomes “if paidAt” |
| B3. Treat `LOCKED` as paid | No pay step | Conflates approval lock with cash settlement — wrong |

**Recommendation: B1 — add `PayrollRunStatus.PAID`.**

### C. Idempotency

| Option | Pros | Cons |
|--------|------|------|
| **C1. `Transaction.payrollRunId String? @unique`** | DB-enforced one row; second pay finds existing | Needs relation + Restrict policy |
| C2. Application-only check | No schema | Race → double pay |
| C3. Idempotency-Key header | Good for HTTP | Insufficient alone |

**Recommendation: C1 + status guard `updateMany({ status: LOCKED })` + catch unique violation → return existing.**

### D. Period uniqueness after void

| Option | Pros | Cons |
|--------|------|------|
| D1. Keep `@unique` forever | Simple | Voided paid run permanently blocks the period |
| **D2. Partial unique: one non-`VOIDED` run per period** | Allows corrective re-run after void | Raw SQL index; Prisma `@@unique` removed |
| D3. Allow many runs; “current” flag | Flexible | More UI/query complexity |

**Recommendation: D2 — replace `periodId @unique` with partial unique index  
`CREATE UNIQUE INDEX … ON "PayrollRun" ("periodId") WHERE status <> 'VOIDED';`**

### E. Ledger “reversal”

| Option | Pros | Cons |
|--------|------|------|
| **E1. Soft-void linked transaction (ADR-017)** | Consistent with finance | No inverse entry |
| E2. Create reversing INCOME | Looks like accounting | Invents new patterns; pollutes categories |
| E3. Hard-delete transaction | Breaks audit | Forbidden |

**Recommendation: E1 only.**

---

## Recommended approach (locked for implementation)

| Decision | Choice |
|----------|--------|
| `TransactionSource.PAYROLL` | **YES — add** |
| `Transaction.payrollRunId` | **YES — nullable `@unique`, FK → `PayrollRun`** |
| Posting shape | **One aggregate EXPENSE** |
| Amount | **`PayrollRun.netTotal`** (net cash out; resolves ADR-022 Q2) |
| Category | **`ExpenseCategory.STAFF_SALARY`** |
| Payment method | **`CASH` default**; optional override at pay time (`CASH` \| `CHECK` + due date if CHECK) |
| Paid state | **`PayrollRunStatus.PAID`** |
| Unpay | **Not in P4** |
| Void paid run | Void linked `Transaction` + set run `VOIDED` atomically |
| Void unpaid `LOCKED` | Run → `VOIDED`; no ledger row |
| Reopen | **Only unpaid `LOCKED` → `APPROVED`**; forbidden once `PAID` / `VOIDED` |
| Manual forge of `PAYROLL` | Block in finance create/update validation + service |
| Edit/void payroll txs from finance UI | **Read-only in UI**; service rejects update; void **only via payroll void** |
| Employee notify on pay | **Defer full employee blast to P5**; P4 emits `PAYROLL_PAID` to SUPER_ADMIN + HR_MANAGER + FINANCE_MANAGER + run creator (exclude actor) |
| Currency | Post integer amount as-is; description notes period + run number; no IRR→تومان conversion |

### Exact lifecycle (P4)

```
… → APPROVED → LOCKED ─┬─ pay ──► PAID ── void ──► VOIDED
                        │              ▲
                        │              └── (no reopen)
                        ├─ void ──► VOIDED (no ledger)
                        └─ reopen (SUPER_ADMIN, unpaid only) → APPROVED
```

### Exact behavior matrix

| Action | From | Effect |
|--------|------|--------|
| **pay** | `LOCKED` | Create aggregate `Transaction` (`PAYROLL`, `STAFF_SALARY`, amount=`netTotal`, `payrollRunId=run.id`); set run `PAID`, `paidAt`, `paidById`; event `PAID`; notify `PAYROLL_PAID`. Repeated or concurrent pay returns `CONFLICT`. |
| **unpay** | — | **Not supported.** |
| **void** (unpaid) | `LOCKED` | Run → `VOIDED`; event `VOIDED`; no finance change. |
| **void** (paid) | `PAID` | In one `$transaction`: void linked finance tx (set `voidedAt`); run → `VOIDED`; payroll event `VOIDED` + meta `{ transactionId }`; finance event `VOIDED`. Emit existing `TRANSACTION_VOIDED`. |
| **reopen** | `LOCKED` only if unpaid | → `APPROVED`; clear lock fields (existing P3). **Reject if `PAID`.** |
| **finance void of payroll tx** | Active `source=PAYROLL` | **FORBIDDEN** in public `voidTransaction`. Void only via payroll void path. |
| **ledger reversal** | — | Soft void only; no reversing entry. |

---

## Schema changes

### Additive enums

```prisma
enum TransactionSource {
  MANUAL
  PAYROLL
}

enum PayrollRunStatus {
  // existing…
  PAID   // after LOCKED
}

enum PayrollRunEventType {
  // existing…
  PAID
}

enum NotificationEventKey {
  // existing…
  PAYROLL_PAID
}
```

### `Transaction`

```prisma
model Transaction {
  // …
  payrollRunId String?     @unique
  payrollRun   PayrollRun? @relation(fields: [payrollRunId], references: [id], onDelete: Restrict)
}
```

### `PayrollRun`

```prisma
model PayrollRun {
  // remove periodId @unique — replace with partial unique in SQL migration
  periodId String
  // …
  paidAt   DateTime?
  paidById String?
  paidBy   User? @relation("PayrollRunPayer", fields: [paidById], references: [id], onDelete: SetNull)

  ledgerTransaction Transaction?

  @@index([periodId])
  @@index([paidById])
  @@index([paidAt])
}
```

### Migration SQL (conceptual)

1. `ALTER TYPE … ADD VALUE` for `PAYROLL`, `PAID` (status + event), `PAYROLL_PAID`
2. Add nullable columns + FKs
3. Drop `"PayrollRun_periodId_key"` unique
4. `CREATE UNIQUE INDEX "PayrollRun_periodId_active_key" ON "PayrollRun"("periodId") WHERE status <> 'VOIDED';`
5. No data backfill

**Migration risk: LOW–MEDIUM** (additive enums/columns; unique index rewrite needs brief lock; existing rows all non-void so index builds cleanly).

---

## Services

| File | Responsibility |
|------|----------------|
| `lib/services/payroll/runs/posting.ts` | Shared helpers: amount/description, create aggregate tx, void linked tx |
| `lib/services/payroll/runs/pay.ts` | `payPayrollRun`: auth → guard LOCKED → `$transaction` create tx + status PAID + event |
| Modify `void.ts` | Allow `LOCKED` \| `PAID`; if paid, void ledger in same TX |
| Modify `reopen.ts` | Reject `PAID` |
| Modify `transitions.ts` | `LOCKED → [PAID, VOIDED, APPROVED]`; `PAID → [VOIDED]`; immutability includes `PAID` |
| Modify `permissions.ts` | `canPayPayroll` = FINANCE_MANAGER + SUPER_ADMIN |
| Modify `financial/transactions.ts` | Reject create/update with `source=PAYROLL`; reject void of `PAYROLL` from public API |
| Modify `validations/finance.ts` | Manual create: force `source=MANUAL` |
| Optional | Retry on `transactionNumber` unique conflict |
| `notify.ts` | `notifyPayrollPaid` |

**Description template:**  
`پرداخت حقوق {runNumber} — دوره {periodLabel} ({employeeCount} نفر)`

---

## APIs

| Method | Path | Body | Role |
|--------|------|------|------|
| POST | `/api/admin/payroll/runs/[id]/pay` | optional `{ paymentMethod?, checkDueDate? }` | Finance + admin |
| POST | existing `/void` | `{ reason? }` | Extended for `PAID` |
| POST | existing `/reopen` | — | Unpaid `LOCKED` only |

Server action: `payPayrollRunAction`.

**Do not** add finance API to create payroll-sourced rows.

---

## UI changes

| Surface | Change |
|---------|--------|
| Run detail | **Pay** when `LOCKED` + finance role; hide reopen when `PAID`; void on `LOCKED`/`PAID` |
| Badges / events | `PAID`; meta with `transactionNumber` |
| Run detail | Link to `/admin/financial/[id]` when paid |
| Finance detail | Badge منبع حقوق; disable edit/void for `PAYROLL` |
| Finance list | Optional `source=PAYROLL` filter |

---

## Notifications

| Event | When | Recipients |
|-------|------|------------|
| `PAYROLL_PAID` | After pay commits | SUPER_ADMIN, HR_MANAGER, FINANCE_MANAGER, run creator (exclude actor) |
| `TRANSACTION_VOIDED` | When voiding paid run | Existing finance pattern |
| Employee payslip notify | **P5** | — |

Vars: `runNumber`, `periodLabel`, `netTotal`, `employeeCount`, `transactionNumber`. Option A after commit.

---

## Concurrency

1. **Pay:** `updateMany({ id, status: "LOCKED" })` → `PAID`; reconcile if already `PAID` + tx exists.
2. **Create Transaction** with unique `payrollRunId`; duplicate P2002 maps to `CONFLICT`.
3. **Void paid:** guarded `updateMany` on run + tx `voidedAt: null`.
4. Number allocation: 1–2 retries on `transactionNumber` unique conflict.

---

## Risks

| Risk | Mitigation |
|------|------------|
| Double pay | Unique `payrollRunId` + status guard |
| Spoofed `PAYROLL` source | Lock source in finance validation/services |
| Orphan PAID / missing tx | Single `$transaction`; reconcile on read |
| Finance void orphans PAID | Forbid public void of `PAYROLL` txs |
| Period trapped after void | Partial unique excluding `VOIDED` |
| Net vs gross | Lock **net**; document ADR-022 Q2 |
| Manual `STAFF_SALARY` double-count | Filter reports by `source`; ops guidance |
| Numbering races | Retry on unique |
| HR paying | Finance-only permission |

---

## Acceptance criteria

- [x] `LOCKED` pay once → one `Transaction` (`PAYROLL`, `STAFF_SALARY`, `amount=netTotal`)
- [x] Second pay fails with CONFLICT (no duplicate row)
- [x] Manual finance create cannot set `source=PAYROLL`
- [x] Finance update/void of payroll tx rejected
- [x] Void `PAID` voids linked tx atomically
- [x] Void unpaid `LOCKED` touches no finance row
- [x] Reopen forbidden for `PAID`
- [x] New run allowed for same period after void
- [x] Finance aggregates include non-voided payroll expenses
- [x] `PAYROLL_PAID` emitted after pay
- [x] Pay UI, paid metadata, ledger link, and finance read-only protection shipped
- [x] `tsc` + eslint pass
- [x] ADR-022 Q2/Q3 marked decided

---

## Incremental milestones (M1–M4)

### M1 — Schema + SSoT + finance guards
- Migration: enums, `payrollRunId`, `paidAt`/`paidById`, partial unique on period
- `transitions.ts`, constants, validations
- Force finance `source=MANUAL`; reject PAYROLL void/update
- Verify: migrate, generate, tsc

### M2 — Posting services
- `posting.ts` + `pay.ts`; extend void/reopen/permissions/notify
- Idempotent pay + atomic void-paid
- Verify: tsc, eslint; no routes yet

### M3 — APIs + actions
- `POST …/pay`; actions; void/reopen guards via services
- Verify: smoke pay×2; void paid; reopen blocked

### M4 — UI + docs
- Pay button, badges, finance read-only PAYROLL, ledger link
- Update progress/handoff/project-spec/implementation-plan/ADR-022
- Mark P4 COMPLETE; next = P5

---

## Implementation order

1. M1 schema (partial unique carefully)  
2. Finance source lock (before clients see `PAYROLL`)  
3. Transitions + permissions  
4. Pay / void-paid services  
5. APIs/actions  
6. UI  
7. Docs + ADR Q2/Q3  

---

## Commit plan

| Commit | Scope |
|--------|--------|
| 1 | `chore(payroll-p4): schema PAYROLL source, payrollRunId, PAID status, partial period unique` |
| 2 | `fix(finance): prevent manual PAYROLL forge; block void/update of payroll txs` |
| 3 | `feat(payroll-p4): pay + void-paid posting services and notify` |
| 4 | `feat(payroll-p4): pay API/action + reopen/void guards` |
| 5 | `feat(payroll-p4): UI pay flow, badges, finance read-only payroll txs` |
| 6 | `docs: mark Payroll P4 complete; lock ADR-022 Q2/Q3` |

---

## Migration risk assessment

| Factor | Assessment |
|--------|------------|
| Enum additive | Low |
| Nullable FK + unique | Low |
| Drop/replace period unique | **Medium** — no duplicate active runs today; deploy M1 alone first |
| Rollback | Enum values sticky; drop FK/columns possible before pay traffic |
| Downtime | Near-zero |

**Overall: LOW–MEDIUM.**

---

## Final recommendations

| Question | Answer |
|----------|--------|
| Add `TransactionSource.PAYROLL`? | **YES** |
| Add `Transaction.payrollRunId` `@unique`? | **YES** |
| Aggregate vs per-employee? | **One aggregate transaction per run** |
| Amount? | **`netTotal`** |
| Unpay? | **No** |
| Reversal? | **Soft-void linked transaction only** |
| New status `PAID`? | **YES** |
| Period after void? | **Allow new run via partial unique excluding VOIDED** |

---

## P4 IMPLEMENTATION COMPLETE: YES

### Suggested implementation prompt

```
Begin Payroll P4 — Milestone 1 (schema + SSoT + finance guards).

CONTEXT: docs/features/payroll/payroll-p4-implementation-plan.md is FINAL and APPROVED.
P1–P3 COMPLETE. Do NOT implement pay services, APIs, or UI yet.

Implement M1 only:
- TransactionSource.PAYROLL
- Transaction.payrollRunId unique FK
- PayrollRunStatus.PAID + event PAID + paidAt/paidById
- Partial unique index: one non-VOIDED run per period
- transitions.ts + constants/validations
- Force finance create source=MANUAL; reject update/void of PAYROLL txs

Verify: prisma migrate, generate, tsc, eslint.
Update progress.md + handoff.md. STOP.
```
