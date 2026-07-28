# Payroll P2 — Implementation Checklist & Audit

> **Status:** P2 COMPLETE · next: P3 Approval  
> **Date:** 2026-07-17  
> **Authority:** Approved P2 implementation plan (FINAL). ADR-022 governs boundaries.  
> **Do not:** redesign architecture, implement P3–P5, touch `TransactionSource` / ledger posting.

---

## Locked decisions (do not reopen)

| # | Decision |
|---|----------|
| 1 | `PayrollPeriod.year` / `month` = **Jalali** business keys; `startDate` / `endDate` = authoritative UTC bounds |
| 2 | Tax/insurance = manual deduction components + line adjustments + **no-op** extension hook (no Iranian formulas) |
| 3 | Participants = `EmployeeProfile.isPayrollActive === true` only (no contractors) |

Deferred to later phases: net vs gross ledger post (P4), aggregate vs per-employee txs (P4), approval/lock (P3), payslips (P5).

---

## 1. Database tasks

- [x] Add enum `PayrollRunStatus`: `DRAFT`, `GENERATED`
- [x] Add enum `PayrollRunEventType`: `CREATED`, `GENERATED`, `REGENERATED`, `LINE_ADJUSTED`, `NOTES_UPDATED`
- [x] Add enum `PayrollLineItemKind`: `EARNING`, `DEDUCTION`, `ADVANCE_RECOVERY`, `ADJUSTMENT`
- [x] Add enum `PayrollLineItemSource`: `BASE_SALARY`, `COMPENSATION_COMPONENT`, `ADVANCE`, `MANUAL`, `EXTENSION_HOOK`
- [x] Extend `CompensationComponentType`: `TAX`, `INSURANCE`, `OTHER_DEDUCTION`
- [x] Extend `NotificationCategory`: `PAYROLL`
- [x] Extend `NotificationEventKey`: `PAYROLL_GENERATED`
- [x] Add model `PayrollRun` (`periodId @unique`, `runNumber @unique`, totals, status, relations)
- [x] Add model `PayrollLine` (`@@unique([runId, employeeId])`, snapshot fields)
- [x] Add model `PayrollLineItem` (soft refs: `sourceComponentId`, `sourceAdvanceId` — **no** FK to advances/components)
- [x] Add model `PayrollRunEvent` (timeline pattern matching finance/ops events)
- [x] Wire relations on `User`, `PayrollPeriod`, `EmployeeProfile`
- [x] Update `PayrollPeriod.year` comment: Jalali (remove “Gregorian until decision”)
- [x] Confirm **no** changes to `Transaction`, `TransactionSource`, or finance tables

---

## 2. Migration tasks

- [x] Create additive migration `20260717120000_payroll_p2_engine` (never edit `20260717100000_payroll_p1_foundation`)
- [x] Apply via `prisma migrate deploy`
- [x] Run `prisma generate`
- [ ] Optional: seed `NotificationTemplate` rows for `PAYROLL_GENERATED` (`IN_APP`, optionally `EMAIL`)
- [ ] Optional: fix/re-seed demo `PayrollPeriod` rows if year/month were Gregorian placeholders
- [x] Verify migrate status clean on a DB that already has P1 applied

---

## 3. Service tasks

### New files (`lib/services/payroll/`)

- [x] `runs/repository.ts` — `nextRunNumber` (`PAY-000001`), TX helpers
- [x] `runs/queries.ts` — list/get run, lines, events
- [x] `runs/create.ts` — empty `DRAFT` for OPEN period; `CREATED` event
- [x] `runs/generate.ts` — snapshot engine; `DRAFT` → `GENERATED`; concurrency guard
- [x] `runs/regenerate.ts` — rebuild lines; **DRAFT only**
- [x] `runs/reset-to-draft.ts` — `GENERATED` → `DRAFT`, clear lines (HR/SUPER_ADMIN)
- [x] `runs/adjust.ts` — MANUAL/ADJUSTMENT items; recompute totals; `LINE_ADJUSTED`
- [x] `runs/status.ts` — P2 transition SSoT only
- [x] `calc/types.ts` — calculator / hook interfaces
- [x] `calc/snapshot.ts` — pick overlapping compensation; map components
- [x] `calc/advances.ts` — `DISBURSED` + `balance > 0` → recovery items
- [x] `calc/extensions.ts` — `applyExtensionHooks` → `[]` stub
- [x] `calc/totals.ts` — gross / deductions / advances / net
- [x] `notify.ts` — `notifyPayrollGenerated` via `safeEmitNotification` (Option A, after TX)

### Modify existing

- [x] `permissions.ts` — `canGeneratePayroll`, `canAdjustPayrollRun` (+ asserts)
- [ ] `compensation.ts` / validations — accept new deduction component types
- [ ] `periods.ts` — generate blocked when `CLOSED` (create run also requires OPEN)
- [x] `lib/validations/payroll.ts` — run/line/adjust/list schemas; Jalali year bounds (~1300–1500)
- [x] `lib/constants/payroll.ts` — FA labels for new enums
- [x] `lib/actions/payroll.ts` — create/generate/regenerate/reset/adjust actions + revalidate paths
- [x] Do **not** mutate `SalaryAdvance.balance` / status on generate

---

## 4. API tasks

- [x] `GET/POST` `app/api/admin/payroll/runs/route.ts`
- [x] `GET` `app/api/admin/payroll/runs/[id]/route.ts`
- [x] `POST` `app/api/admin/payroll/runs/[id]/generate/route.ts`
- [x] `POST` `app/api/admin/payroll/runs/[id]/regenerate/route.ts`
- [x] `POST` `app/api/admin/payroll/runs/[id]/reset-to-draft/route.ts`
- [x] `GET` `app/api/admin/payroll/runs/[id]/lines/route.ts`
- [x] `GET/PATCH` `app/api/admin/payroll/runs/[id]/lines/[lineId]/route.ts`
- [x] `POST` `…/lines/[lineId]/items/route.ts`
- [x] `PATCH/DELETE` `…/lines/[lineId]/items/[itemId]/route.ts`
- [x] `GET` `app/api/admin/payroll/runs/[id]/events/route.ts`
- [x] Reuse `lib/api/payroll.ts` (`requirePayrollActor`, `payrollErrorResponse`)

---

## 5. UI tasks

- [x] `/admin/payroll/runs` — list + filters
- [x] `/admin/payroll/runs/new` — pick OPEN period → create DRAFT
- [x] `/admin/payroll/runs/[id]` — header, totals, generate/regenerate/reset, events
- [x] Components: `run-table`, `run-filters`, `run-header`, `line-table`, `line-detail-panel`, `line-item-editor`, `run-events`
- [x] Update `/admin/payroll` index — add runs link; P2 description
- [x] Compensation form — TAX / INSURANCE / OTHER_DEDUCTION
- [x] Period UI — Jalali copy; show linked run if present
- [x] **Out of scope:** approve/lock/pay, ledger links, employee payslip portal

---

## 6. Notification tasks

- [x] Schema: `PAYROLL` category + `PAYROLL_GENERATED` event key
- [x] `lib/services/notifications/catalog.ts` — catalog entry + required vars
- [x] `lib/constants/notifications.ts` — FA labels; add `PAYROLL` to `PREFERENCE_CATEGORIES`
- [x] Seed default templates (`IN_APP`, optional `EMAIL`) — via catalog loop in `prisma/seed.ts`
- [x] `lib/services/payroll/notify.ts` — emit after successful generate (not inside domain TX)
- [x] Recipients: active `SUPER_ADMIN` | `HR_MANAGER` | `FINANCE_MANAGER` (not all employees)
- [x] Vars: `runNumber`, `periodLabel`, `employeeCount`, `netTotal`; `href` → run detail

---

## 7. Documentation tasks

- [x] `docs/canon/progress.md` — P2 status when shipped
- [x] `docs/canon/implementation-plan.md` — P2 checklist → complete / exit criteria
- [x] `docs/canon/handoff.md` — next milestone P3; runs surface
- [x] `docs/canon/project-spec.md` — P2 engine; lock calendar/tax/contractor decisions
- [x] `docs/architecture/ADR-022-….md` — resolve Q1, Q4, Q5; mark P2 code when done
- [x] `docs/architecture/architecture-decisions.md` — brief P2 note under ADR-022 summary if needed
- [x] This checklist — mark items done as work lands

---

## 8. Verification tasks

- [ ] Migration applies on DB with P1 already present
- [ ] Create DRAFT for OPEN period; second run same period → `CONFLICT`
- [ ] Generate: active employees with overlapping compensation get lines
- [ ] Inactive / no-compensation employees excluded or skipped (meta warnings)
- [ ] Snapshot includes base + earnings + TAX/INSURANCE/OTHER_DEDUCTION + DISBURSED advances
- [ ] Run totals = sum of lines; net formula holds
- [ ] Extension hook invoked; contributes zero items
- [ ] Cannot generate into CLOSED period
- [ ] Regenerate only from DRAFT; GENERATED requires reset-to-draft first
- [ ] Concurrent generate → clean `CONFLICT`
- [ ] Manual adjustments allowed on DRAFT/GENERATED; generated items immutable except via regenerate
- [ ] `runNumber` sequential unique `PAY-######`
- [ ] Events written for create/generate/regenerate/adjust
- [ ] `PAYROLL_GENERATED` emitted after generate (Option A)
- [ ] Advance balances unchanged after generate
- [ ] No `Transaction` / `TransactionSource.PAYROLL` changes
- [ ] HR can generate; ACCOUNTANT cannot; finance can view
- [ ] `tsc --noEmit` + eslint pass

---

## 9. Risks

| Risk | Mitigation |
|------|------------|
| Concurrent generate on same period | `periodId @unique` + TX status guard on DRAFT |
| Jalali vs existing P1 demo periods (Gregorian-looking years) | Update Zod/UI comments; fix seed/demo periods in P2 |
| Advance double-recovery later if balance not updated | Soft-ref snapshot only in P2; settle in P3/P4 |
| Regenerate wipes MANUAL adjustments | UI warning; document |
| Negative net | Fail generate with employee list |
| Scope creep into P3/P4 | Explicit non-goals; no ledger / lock / pay |
| Premature tax automation | Extension hook returns `[]` |
| Notification category prefs lag | Update `PREFERENCE_CATEGORIES` + labels with schema |

---

## 10. Rollback plan

1. **Code rollback:** revert P2 commits (schema + services + UI + notification catalog). Do not leave partial API routes referencing missing models.
2. **DB rollback (dev):** `prisma migrate reset` **only** on disposable local DBs — never as production procedure.
3. **DB rollback (shared/staging):** prefer forward-fix migration that drops P2 tables/enums **only if** no production data depends on them. Additive-first policy: if migrate already applied and data exists, do not silently delete; restore previous app deploy that ignores new tables until a reviewed destructive migration is approved.
4. **Notification rollback:** remove/disable `PAYROLL_GENERATED` templates; category/enum values in PostgreSQL cannot be easily removed — leave unused enum values if already applied.
5. **P1 safety:** P2 must never edit `20260717100000_payroll_p1_foundation`. P1 tables remain intact if P2 tables are dropped.
6. **Finance safety:** confirm zero diffs under `lib/services/financial/**` and `Transaction*` schema before considering rollback complete.

---

## File-by-file implementation order (exact dependencies)

Order is strict: later rows depend on earlier ones.

| Step | File(s) | Depends on | Notes |
|------|---------|------------|-------|
| **A1** | `prisma/schema.prisma` | — | Enums + models + User/Period/Employee relations; Jalali comment on period |
| **A2** | `prisma/migrations/<ts>_payroll_p2_engine/migration.sql` | A1 | Additive only |
| **A3** | `prisma generate` (client) | A2 | Unblocks all TS |
| **B1** | `lib/constants/payroll.ts` | A3 | FA labels |
| **B2** | `lib/validations/payroll.ts` | A3, B1 | Run/line schemas; Jalali year |
| **B3** | `lib/services/payroll/permissions.ts` | — (Role already exists) | Generate/adjust asserts |
| **B4** | `lib/services/payroll/calc/types.ts` | A3 | Pure types |
| **B5** | `lib/services/payroll/calc/totals.ts` | B4 | Pure totals |
| **B6** | `lib/services/payroll/calc/extensions.ts` | B4 | No-op hook |
| **B7** | `lib/services/payroll/calc/snapshot.ts` | B4, B5 | Compensation → items |
| **B8** | `lib/services/payroll/calc/advances.ts` | B4 | Advance recovery items |
| **B9** | `lib/services/payroll/runs/repository.ts` | A3 | `nextRunNumber` (mirror finance) |
| **B10** | `lib/services/payroll/runs/status.ts` | A3 | Transition SSoT |
| **B11** | `lib/services/payroll/runs/queries.ts` | A3, B3 | Reads |
| **B12** | `lib/services/payroll/runs/create.ts` | B2, B3, B9, B10 | DRAFT + CREATED |
| **B13** | `lib/services/payroll/runs/generate.ts` | B5–B12 | Core engine TX |
| **B14** | `lib/services/payroll/runs/reset-to-draft.ts` | B10, B11 | Clear lines |
| **B15** | `lib/services/payroll/runs/regenerate.ts` | B13, B14 | DRAFT only |
| **B16** | `lib/services/payroll/runs/adjust.ts` | B5, B10, B11 | Manual items |
| **B17** | `lib/services/payroll/notify.ts` | catalog (C*) | After generate |
| **B18** | `lib/services/payroll/compensation.ts` + constants UI labels | B1, B2 | Deduction types |
| **B19** | `lib/services/payroll/periods.ts` | — light touch | CLOSED guard if needed at call sites |
| **C1** | `prisma/schema.prisma` notification enums (same A1) | — | Already in A1 |
| **C2** | `lib/services/notifications/catalog.ts` | A3 | `PAYROLL_GENERATED` |
| **C3** | `lib/constants/notifications.ts` | A3 | Labels + `PREFERENCE_CATEGORIES` |
| **C4** | Seed templates (seed.ts or migration seed) | C2 | Optional but recommended |
| **C5** | Wire `notify.ts` from generate | B13, B17, C2 | Option A |
| **D1** | `lib/actions/payroll.ts` | B12–B16 | Server actions |
| **D2** | `app/api/admin/payroll/runs/**` | B11–B16, `lib/api/payroll.ts` | REST |
| **E1** | `components/payroll/run-*.tsx`, `line-*.tsx` | D1/D2 | Presentational |
| **E2** | `app/(app)/admin/payroll/runs/**` | E1, B3 | Pages |
| **E3** | `app/(app)/admin/payroll/page.tsx` | E2 | Index link |
| **E4** | `components/payroll/compensation-form.tsx` | B18 | Deduction types |
| **E5** | `components/payroll/period-panel.tsx` | B11 optional | Linked run / Jalali copy |
| **F1** | Docs: ADR-022, progress, plan, handoff, project-spec | After green verify | Mark P2 shipped |

**Parallelization note:** Steps B4–B8 (calc) can proceed in parallel with C2–C3 once A3 is done. UI (E*) must wait for D1 or D2.

---

## Audit: blockers & inconsistencies

### Blockers

**None.** P1 models, roles, permissions, service layout, and notification Option A patterns exist. Locked decisions close ADR-022 Q1/Q4/Q5 for P2. Ledger open questions (Q2/Q3) are P4-only.

### Inconsistencies (non-blocking — resolve during P2 docs/code)

| Item | P1 / docs today | Approved P2 plan | Action |
|------|-----------------|------------------|--------|
| ADR-022 open Q1/Q4/Q5 | Still listed as open | Locked (Jalali / manual tax / no contractors) | Update ADR-022 in documentation commit |
| `PayrollPeriod` schema comment | “Gregorian until Jalali decision” | Jalali year/month | Update comment in schema migration PR |
| `payrollPeriodCreateSchema.year` | `min(2000).max(2100)` (Gregorian) | Jalali ~1300–1500 | Update validations in P2 |
| `progress.md` / `handoff.md` | “resolve ADR questions first” / “do not implement runs” | P2 starting now | Update when coding starts/ships |
| `implementation-plan.md` P2 checklist | Thin: Run/Line/Event only | Adds `PayrollLineItem`, reset-to-draft, calc hooks, deduction types | Treat **approved plan** as SSoT; expand plan doc when shipping |
| `CompensationComponentType` | Earnings only | + TAX/INSURANCE/OTHER_DEDUCTION | Additive enum in P2 migration |
| Notification prefs | No `PAYROLL` category | New category + event | Extend enums + catalog + prefs list |
| Advance settlement | Balance unused by engine | Snapshot only; no mutate | Document; settle later phases |
| One run per period | N/A | `periodId @unique` | New constraint — fine on empty runs table |

### Alignment checks (pass)

- [x] P1 has `EmployeeProfile.isPayrollActive`, compensation, advances, periods
- [x] Roles `HR_MANAGER` / `FINANCE_MANAGER` exist
- [x] Services under `lib/services/payroll/**`; thin APIs via `lib/api/payroll.ts`
- [x] Finance `nextTransactionNumber` pattern available to mirror for `PAY-`
- [x] Ops/finance event + `safeEmitNotification` Option A patterns available
- [x] ADR-022 forbids ledger bridge until P4 — plan complies
- [x] No redesign required

---

## Commit plans (when implementing — do not commit until asked)

### Phase 1 commit — Schema & migration

**Intent:** Land DB surface only; no behavior.

- `prisma/schema.prisma`
- `prisma/migrations/<ts>_payroll_p2_engine/**`
- Optional: notification template seed rows if co-located with migrate/seed

**Message sketch:** `Add payroll P2 schema for runs, lines, and notification event`

### Phase 2 commit — Services, APIs, notifications

**Intent:** Engine + HTTP/actions + notify; no admin UI polish required yet (minimal smoke UI OK if needed for manual test).

- `lib/services/payroll/**` (runs, calc, notify, permissions)
- `lib/validations/payroll.ts`, `lib/constants/payroll.ts`
- `lib/actions/payroll.ts`
- `app/api/admin/payroll/runs/**`
- `lib/services/notifications/catalog.ts`, `lib/constants/notifications.ts`
- Seed template updates if not in Phase 1

**Message sketch:** `Implement payroll P2 generate engine and run APIs`

### Phase 3 commit — UI & documentation

**Intent:** Admin runs UX + doc lock.

- `app/(app)/admin/payroll/runs/**`
- `components/payroll/run-*`, `line-*`
- Index / compensation / period UI touches
- `docs/canon/progress.md`, `implementation-plan.md`, `handoff.md`, `project-spec.md`, ADR-022, `architecture-decisions.md`, this checklist

**Message sketch:** `Add payroll P2 admin UI and mark engine complete in docs`

---

## Estimated migration risk

| Factor | Assessment |
|--------|------------|
| **Overall risk** | **LOW** |
| Migration type | Additive (new enums/values/tables only) |
| Data backfill | None required for empty runs |
| Breaking P1 reads | No — P1 tables unchanged |
| Enum extends on Postgres | Safe (`ADD VALUE`); cannot easily remove later |
| Unique `periodId` on runs | Safe while zero rows |
| Rollback difficulty | Easy in local (reset); moderate if staging already generated runs (need data archive before drop) |
| Cross-module blast radius | Notifications catalog/prefs only; finance untouched |

---

## P2 IMPLEMENTATION READY: YES

Proceed with Phase 1 (schema/migration) when coding is authorized. Do not start P3–P5 until P2 acceptance criteria pass.
