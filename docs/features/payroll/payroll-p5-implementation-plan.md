# Payroll P5 — Employee Self-Service & Reporting Implementation Plan

> **Status:** COMPLETE · CODE WRITTEN: YES
> **Date:** 2026-07-17  
> **Authority:** ADR-022 §5/§133–134, `docs/canon/implementation-plan.md` P5, this audit  
> **Depends on:** Payroll P1–P4 COMPLETE  
> **Do not:** accounting/GL changes, payroll recalculation, tax engine, approval workflow changes, contractor payroll, advance balance mutation

---

## 1. Audit summary

Read-only audit of docs + schema + `lib/services/payroll/**` + `lib/services/financial/**` + admin payroll UI/APIs + notifications (2026-07-17).

### 1.1 Current payroll capabilities

| Area | Status |
|------|--------|
| Employee profiles (`EmployeeProfile` ↔ `User`) | ✅ P1 |
| Compensation profiles + components | ✅ P1 |
| Salary advances (PENDING → DISBURSED / SETTLED / VOIDED) | ✅ P1 |
| Payroll periods (Jalali `year`/`month`; UTC `startDate`/`endDate`) | ✅ P1 |
| Run generate from compensation + advances (snapshot lines/items) | ✅ P2 |
| Manual line adjustments (pre-review) | ✅ P2 |
| Approval: submit → approve/reject → lock | ✅ P3 |
| Void / reopen (unpaid LOCKED only) | ✅ P3 |
| Pay → aggregate ledger post | ✅ P4 |
| Void paid → soft-void linked `Transaction` | ✅ P4 |
| Admin UI under `/admin/payroll/*` | ✅ P1–P4 |
| Employee self-service / payslips / PDF / CSV / reports | ❌ Not built |

### 1.2 Current statuses and workflow

```
DRAFT ⇄ GENERATED → IN_REVIEW → APPROVED → LOCKED → PAID → VOIDED
IN_REVIEW → GENERATED (reject)
LOCKED → APPROVED (reopen, SUPER_ADMIN, unpaid only)
LOCKED → VOIDED (void unpaid; no ledger)
PAID → VOIDED (void paid; soft-void ledger)
VOIDED terminal; reopen forbidden after PAID
```

SSoT: `lib/services/payroll/runs/transitions.ts`.  
Lines immutable once status ≥ `IN_REVIEW`.

### 1.3 Ledger integration status

| Item | Finding |
|------|---------|
| `TransactionSource.PAYROLL` | ✅ Present |
| `Transaction.payrollRunId` `@unique` | ✅ Present |
| Posting shape | One aggregate `EXPENSE` / `STAFF_SALARY` for `netTotal` |
| Idempotent pay | Status guard + unique FK |
| Finance forge/update/void of PAYROLL | Blocked in finance services |
| Manual `STAFF_SALARY` path | Still exists (dual path accepted) |
| Per-employee ledger rows | Intentionally absent (detail in `PayrollLine`) |

### 1.4 Existing notifications

| Event key | Recipients (today) | Channels (catalog) |
|-----------|--------------------|--------------------|
| `PAYROLL_GENERATED` | SUPER_ADMIN, HR_MANAGER, FINANCE_MANAGER (− actor) | EMAIL |
| `PAYROLL_APPROVED` | SUPER_ADMIN, HR_MANAGER, run creator (− actor) | EMAIL |
| `PAYROLL_PAID` | SUPER_ADMIN, HR_MANAGER, FINANCE_MANAGER (− actor) | EMAIL |

**No employee-facing payroll notification.** P4 explicitly deferred payslip notify to P5. Option A (`safeEmitNotification` after domain TX) remains mandatory.

### 1.5 Technical debt and known limitations

| # | Debt | Impact on P5 |
|---|------|--------------|
| D1 | Advance `balance` not mutated on generate/pay | Advance register shows master `SalaryAdvance` state; recoveries are snapshot-only on lines |
| D2 | Currency label تومان (finance UI) vs `IRR` (payroll) | Document unit equivalence; no conversion in P5 |
| D3 | No PDF library / no export pipeline in `package.json` | P5 must introduce PDF + CSV strategies |
| D4 | No Jalali formatting helper beyond period keys | Use `period.year`/`month`/`label` for display; avoid inventing a calendar engine |
| D5 | Admin payroll hub copy still says “فاز P2” | Docs/UI copy refresh in P5 docs pass |
| D6 | `transactionNumber` allocation can race (retry once) | Unrelated to P5 reads |
| D7 | No CSV/Excel anywhere in app yet | First export surface — keep simple UTF-8 CSV |
| D8 | Storage is local-only (`getStorageProvider`) | Fits payslip PDFs; same ADR-009/010 pattern |

### 1.6 Risks for P5

| Risk | Severity | Notes |
|------|----------|-------|
| PII leak (other employees’ lines) | **High** | Must enforce `EmployeeProfile.userId === actor.id` on every self-service read/download |
| Notifying all employees on pay (SMS cost / noise) | Medium | Prefer IN_APP (+ EMAIL); SMS opt-in or deferred |
| PDF generation blocking request threads | Medium | Lazy generate + cache; keep PDF lib Chromium-free |
| Showing unpaid / voided runs as payslips | Medium | Lock visibility to `PAID` only; hide `VOIDED` |
| Large run employee fan-out notify | Medium | Batch recipient resolution; fail-open Option A |
| Admin CSV including masked bank expansion | Low | Never expand `bankAccountMasked`; never store raw IBAN |
| Stale PDF after void | Low | Invalidate/delete artifact when run voids, or regenerate gate on status |

### 1.7 Architectural blockers

**None.** Snapshots on `PayrollLine` / `PayrollLineItem` already freeze payslip content. `EmployeeProfile.userId` is `@unique`. Ledger bridge does not need changes for self-service. Notifications platform supports new event keys additively.

### 1.8 Whether P5 can start immediately

**YES** — planning and Milestone 1 can start immediately after this document is approved. No P4 leftovers block reads/self-service. Accounting and workflow are closed for P5.

---

## 2. P5 objectives

**Primary:** Employee self-service payroll experience — view historical paid payslips, download PDF, receive notification when pay posts.

**Secondary:** Admin reporting & exports — period/department summaries, run CSV, outstanding advance register.

**Success means:**
1. Any user with an `EmployeeProfile` can open `/payroll` and see **only their** paid payslips.
2. Payslip content is rendered from **immutable line snapshots** (never recalculated from compensation).
3. PDF download is authenticated, ACL-checked, and private-storage backed.
4. On `payPayrollRun`, each included employee gets a payslip-ready notification (Option A).
5. Admins can export CSV and view period/department summaries without spreadsheets.
6. No accounting, approval, tax, or contractor scope creep.

---

## 3. Locked decisions

| # | Decision | Choice |
|---|----------|--------|
| L1 | P5 framing | **Employee self-service first**; admin reports/exports included in same phase |
| L2 | Payslip source of truth | **`PayrollLine` + `PayrollLineItem` snapshots** — never recompute from compensation |
| L3 | Employee visibility | Only lines whose run `status === PAID` |
| L4 | Voided paid runs | **Hidden** from employee portal (and PDF forbidden). Admin reports may include VOIDED with explicit filter |
| L5 | Pre-pay statuses | Employees **cannot** see DRAFT…LOCKED lines |
| L6 | Capability model | Access via `EmployeeProfile` linked to session user — **not** a new Role |
| L7 | Admin override | Payroll admin roles may view any payslip in admin reports; employee routes stay owner-only |
| L8 | PDF strategy | **Server-side PDF** with **pdfkit** (or equivalent Chromium-free lib); **lazy generate + cache** |
| L9 | File storage | Private disk via `getStorageProvider()` under `payroll/payslips/{lineId}.pdf` |
| L10 | Artifact model | **`PayslipArtifact`** `@unique(lineId)` stores storage path + size; regenerate if missing |
| L11 | Void invalidation | On paid-run void, **delete artifact files** (best-effort) and/or refuse download when run ≠ PAID |
| L12 | Localization | UI Persian RTL; amounts integer IRR; period via Jalali `year`/`month`/`label`; no new calendar engine |
| L13 | Employee notify | New event `PAYROLL_PAYSLIP_READY` after pay; recipients = users of lines in run (− actor if also employee) |
| L14 | Notify channels | **IN_APP + EMAIL** for employees; **SMS deferred** (noise/cost) |
| L15 | Admin notify | Keep existing `PAYROLL_PAID` admin blast unchanged |
| L16 | CSV | UTF-8 with BOM for Excel; admin-only; paginated generation for large runs |
| L17 | Advance register | Read-only list of `SalaryAdvance` with `status=DISBURSED` and `balance > 0` |
| L18 | Audit | Append `PayrollAccessEvent` on payslip view/download (light audit, not event-sourcing) |
| L19 | Pagination | Default `page`/`pageSize` on all list endpoints (employee + admin) |
| L20 | Out of scope | Accounting changes, recalculation, tax engine, approval changes, contractors, advance balance mutation, Excel/XLSX, bank payout |

### Architecture options considered (summary)

| Topic | Chosen | Rejected |
|-------|--------|----------|
| Payslip persistence | Snapshot lines + optional PDF artifact | New recalculated Payslip table |
| PDF engine | pdfkit (Node buffer) | Puppeteer/Playwright (heavy); client-only print |
| When visible | PAID only | LOCKED (pre-cash); all statuses |
| Storage | Lazy cache on first download | Always regenerate; pre-generate N PDFs in pay TX |
| Employee nav | `/payroll` capability link | New `EMPLOYEE` role |

---

## 4. Exact Prisma changes

### Additive enum values

```prisma
enum NotificationEventKey {
  // …existing…
  PAYROLL_PAYSLIP_READY
}

enum PayrollAccessEventType {
  PAYSLIP_VIEWED
  PAYSLIP_DOWNLOADED
}
```

### New models

```prisma
/// Cached PDF for a paid payroll line (lazy-generated).
model PayslipArtifact {
  id           String      @id @default(cuid())
  lineId       String      @unique
  line         PayrollLine @relation(fields: [lineId], references: [id], onDelete: Cascade)
  storagePath  String
  fileName     String
  mimeType     String      @default("application/pdf")
  sizeBytes    Int
  generatedAt  DateTime    @default(now())
  /// Optional actor who triggered first generation (null = system/pay hook).
  generatedById String?
  generatedBy  User?       @relation("PayslipArtifactGenerator", fields: [generatedById], references: [id], onDelete: SetNull)
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt

  @@index([generatedAt])
  @@index([generatedById])
}

/// Light audit for employee/admin payslip access.
model PayrollAccessEvent {
  id        String                 @id @default(cuid())
  lineId    String
  line      PayrollLine            @relation(fields: [lineId], references: [id], onDelete: Cascade)
  actorId   String?
  actor     User?                  @relation("PayrollAccessEventActor", fields: [actorId], references: [id], onDelete: SetNull)
  type      PayrollAccessEventType
  meta      Json?
  createdAt DateTime               @default(now())

  @@index([lineId, createdAt])
  @@index([actorId])
  @@index([type])
}
```

### Relation additions on existing models

```prisma
model PayrollLine {
  // …existing fields…
  payslipArtifact PayslipArtifact?
  accessEvents    PayrollAccessEvent[]
}

model User {
  // …existing…
  payslipArtifactsGenerated PayslipArtifact[]    @relation("PayslipArtifactGenerator")
  payrollAccessEvents       PayrollAccessEvent[] @relation("PayrollAccessEventActor")
}
```

### Explicit non-changes

- **No** changes to `Transaction`, `PayrollRunStatus`, approval fields, or advance mutation.
- **No** raw IBAN columns.
- **No** new Role enum value.

---

## 5. Required migrations

| Migration | Contents | Risk |
|-----------|----------|------|
| `YYYYMMDDHHMMSS_payroll_p5_payslip_self_service` | `ALTER TYPE … ADD VALUE 'PAYROLL_PAYSLIP_READY'`; create `PayrollAccessEventType`; create `PayslipArtifact` + `PayrollAccessEvent` tables + FKs/indexes | **LOW** (additive only) |

No data backfill required. Artifacts created on first download (or optional warm cache later).

**Rollback:** Drop new tables; enum values remain sticky in PostgreSQL (acceptable; unused).

---

## 6. New enums/models

| Name | Purpose |
|------|---------|
| `NotificationEventKey.PAYROLL_PAYSLIP_READY` | Employee payslip available after pay |
| `PayrollAccessEventType` | `PAYSLIP_VIEWED` \| `PAYSLIP_DOWNLOADED` |
| `PayslipArtifact` | Cached PDF metadata + storage key |
| `PayrollAccessEvent` | Access audit trail |

---

## 7. Relations

```
User 1──1 EmployeeProfile 1──* PayrollLine *──1 PayrollRun *──1 PayrollPeriod
PayrollLine 1──1? PayslipArtifact
PayrollLine 1──* PayrollAccessEvent
PayrollLine 1──* PayrollLineItem
PayrollRun 1──0..1 Transaction (existing P4 bridge)
```

Self-service join path:

`session.user.id → EmployeeProfile.userId → PayrollLine.employeeId`  
filter `run.status = PAID`.

---

## 8. Services to create or modify

### Create

| File | Responsibility |
|------|----------------|
| `lib/services/payroll/self-service/permissions.ts` | `assertHasEmployeeProfile`, `assertOwnsPayrollLine` |
| `lib/services/payroll/self-service/queries.ts` | List/get own paid payslips (paginated) |
| `lib/services/payroll/payslips/render.ts` | Build payslip DTO from line+items+period (display snapshot) |
| `lib/services/payroll/payslips/pdf.ts` | pdfkit buffer generation (Persian labels, RTL-aware layout as feasible) |
| `lib/services/payroll/payslips/artifact.ts` | Get-or-create artifact; save via storage provider; delete on void |
| `lib/services/payroll/payslips/access.ts` | Append `PayrollAccessEvent` |
| `lib/services/payroll/reports/period-summary.ts` | Admin period totals / status breakdown |
| `lib/services/payroll/reports/department-breakdown.ts` | Group paid/generated lines by `departmentId` |
| `lib/services/payroll/reports/export-csv.ts` | Run lines → CSV string/stream |
| `lib/services/payroll/reports/advance-register.ts` | Outstanding advances list |

### Modify

| File | Change |
|------|--------|
| `lib/services/payroll/permissions.ts` | `canAccessPayrollReports`, `canExportPayroll`; keep admin gates |
| `lib/services/payroll/notify.ts` | `notifyPayrollPayslipReady(run, actor)` — fan-out to line employees |
| `lib/services/payroll/runs/pay.ts` | After commit: call `notifyPayrollPayslipReady` (in addition to admin `notifyPayrollPaid`) |
| `lib/services/payroll/runs/void.ts` | Best-effort delete `PayslipArtifact` rows/files for run lines when voiding `PAID` |
| `lib/services/notifications/catalog.ts` | Catalog entry for `PAYROLL_PAYSLIP_READY` |
| `lib/constants/notifications.ts` | FA label |
| `lib/validations/payroll.ts` | Self-service + report query schemas |
| `lib/actions/payroll.ts` | Thin actions if needed for exports / download triggers |
| `components/layout/app-sidebar.tsx` | Show «فیش حقوقی» when user has employee profile (page still enforces) |

### Explicit non-touch

- `posting.ts` amount/rules  
- Finance create/void guards  
- `transitions.ts` matrix (unless void hook only)  
- Calc/generate/adjust  

---

## 9. APIs

### Employee self-service

| Method | Path | Auth | Notes |
|--------|------|------|-------|
| GET | `/api/payroll/payslips` | Session + EmployeeProfile | Paginated own PAID lines |
| GET | `/api/payroll/payslips/[lineId]` | Owner only | Detail DTO + items |
| GET | `/api/payroll/payslips/[lineId]/pdf` | Owner only | `application/pdf` download; get-or-create artifact; access event |

### Admin reports / exports

| Method | Path | Auth | Notes |
|--------|------|------|-------|
| GET | `/api/admin/payroll/reports/period-summary` | Payroll admin | Query: `periodId` or `year`+`month` |
| GET | `/api/admin/payroll/reports/department-breakdown` | Payroll admin | Query: `runId` or `periodId` |
| GET | `/api/admin/payroll/runs/[id]/export.csv` | Payroll admin + export permission | CSV attachment |
| GET | `/api/admin/payroll/reports/advances` | Payroll admin | Outstanding advance register |
| GET | `/api/admin/payroll/payslips/[lineId]/pdf` | Payroll admin | Admin download of any line in PAID run |

All handlers: thin → services; re-check ACL in services.

---

## 10. UI pages/components

### Employee

| Route | Purpose |
|-------|---------|
| `app/(app)/payroll/page.tsx` | List own payslips (period, net, status badge PAID) |
| `app/(app)/payroll/[lineId]/page.tsx` | Payslip detail (earnings/deductions/advances/net) + PDF button |

| Component | Purpose |
|-----------|---------|
| `components/payroll/self-service/payslip-list.tsx` | Paginated table |
| `components/payroll/self-service/payslip-detail.tsx` | Itemized breakdown |
| `components/payroll/self-service/payslip-download-button.tsx` | Triggers PDF route |

Sidebar: add item «فیش حقوقی» → `/payroll` (enabled when profile exists; safe to show for all staff and let page redirect if no profile).

### Admin

| Route | Purpose |
|-------|---------|
| `app/(app)/admin/payroll/reports/page.tsx` | Hub: period summary, department breakdown, advance register links |
| Extend run detail | «خروجی CSV» + optional «فیش‌ها» admin affordance |

| Component | Purpose |
|-----------|---------|
| `components/payroll/reports/period-summary-panel.tsx` | Totals cards/table |
| `components/payroll/reports/department-table.tsx` | Dept breakdown |
| `components/payroll/reports/advance-register-table.tsx` | Outstanding advances |
| Update `admin/payroll/page.tsx` | Add reports link; refresh hub copy beyond “فاز P2” |

Design: keep blueprint tokens; no new SaaS card chrome; Persian RTL.

---

## 11. Permissions

| Capability | Who |
|------------|-----|
| Employee list/detail/PDF own payslips | User with `EmployeeProfile` for self; line ownership required |
| Admin period/dept reports | SUPER_ADMIN, HR_MANAGER, FINANCE_MANAGER, ACCOUNTANT (`canAccessPayroll`) |
| CSV export | SUPER_ADMIN, HR_MANAGER, FINANCE_MANAGER (**exclude ACCOUNTANT** by default — lock this; accountants can view summaries but not bulk PII export unless SUPER_ADMIN elevates later) |
| Admin PDF of any line | Same as export roles |
| Mutating payroll / pay / void | Unchanged from P3/P4 |

**Hard rules:**
- UI hiding ≠ security; every service asserts.
- Employee APIs never accept `employeeId` override.
- Admin cannot use `/api/payroll/*` employee routes to bypass — separate admin routes.

**Locked CSV roles:** SUPER_ADMIN + HR_MANAGER + FINANCE_MANAGER.

---

## 12. Notifications

| Event | When | Recipients | Channels | Href |
|-------|------|------------|----------|------|
| `PAYROLL_PAYSLIP_READY` | After `payPayrollRun` commits | Each active user linked to a line in the run (− actor) | IN_APP + EMAIL | `/payroll/[lineId]` |
| `PAYROLL_PAID` | Unchanged | Admin roles | EMAIL | `/admin/payroll/runs/[id]` |

**Template vars:** `periodLabel`, `runNumber`, `netAmount`, `employeeName` (optional).

**Catalog:** add entry with required vars; seed/template upsert if project pattern requires.

**Fan-out:** Resolve `PayrollLine.employee.userId` in one query; `recipientIds(..., actor.id)`; Option A fail-open; do **not** emit inside the pay `$transaction`.

**SMS:** deferred (document as P5.1 optional).

---

## 13. File/PDF strategy

1. **DTO** from `renderPayslip(lineId)` — pure data from DB snapshots + period label.
2. **PDF** via pdfkit → `Buffer`.
3. **Storage key:** `payroll/payslips/{lineId}.pdf`.
4. **Get-or-create:** if `PayslipArtifact` exists and file on disk → stream; else generate, `storage.save`, upsert artifact.
5. **Download route:** auth → ACL → access event `PAYSLIP_DOWNLOADED` → stream with `Content-Disposition` filename `payslip-{employeeNumber}-{year}-{month}.pdf`.
6. **Void:** when run → VOIDED from PAID, delete artifacts for that run’s lines (DB cascade on line delete is N/A — lines remain; explicit artifact delete).
7. **No public URLs**; never put files under `public/`.

**PDF content (minimum):** company/product title, employee number + name snapshot, period label (Jalali keys), run number, itemized earnings/deductions/advance recoveries, gross/net, paidAt date, masked bank hint if present, disclaimer that voided payslips are unavailable.

---

## 14. Security considerations

- Owner check on every self-service path (`line.employee.userId === actor.id`).
- Status gate: `run.status === "PAID"` for employee; admin PDF same status gate (VOIDED denied).
- Masked bank only — never log/export raw account numbers.
- CSV exports are admin-authenticated downloads only; consider audit meta `{ runId, rowCount }` on export (optional `PayrollRunEvent` or access log).
- Rate-limit concern: PDF generation — cache prevents repeated CPU; still rely on session auth.
- Do not put net salary in SMS body if SMS added later without privacy review.
- `EXTERNAL_USER` with EmployeeProfile (unusual) still only sees own lines if profile exists.

---

## 15. Edge cases

| Case | Behavior |
|------|----------|
| User has no `EmployeeProfile` | `/payroll` redirects to dashboard with no leak |
| Run PAID then VOIDED | Employee list hides line; PDF returns NOT_FOUND/CONFLICT; artifacts deleted |
| Line without items | Still show totals; empty item sections |
| `employeeName` null | Fall back to current `user.name` for display only in UI chrome — **PDF prefers snapshot** (`employeeName` / `employeeNumber`) |
| Concurrent first PDF downloads | Unique `lineId` on artifact; second writer handles P2002 by re-read |
| Pay with zero employees | No employee notify; admin notify still fires |
| Actor is also an employee on the run | Excluded from own notify list (consistent with other notifies) |
| Large runs (100+ employees) | Paginate lists; CSV built in service with streaming if needed; notify fan-out async |
| Department null on line | Bucket as «بدون واحد» in breakdown |
| Advance recovered on line but master balance unchanged | Register shows master balance; payslip shows snapshot recovery — document dual view |

---

## 16. Risks

| Risk | Mitigation |
|------|------------|
| Cross-employee IDOR | Service-level ownership asserts + tests |
| PDF lib RTL limitations | Use Vazirmatn-compatible embedding if needed; accept pragmatic LTR numeric tables with FA labels |
| Notify storm on pay | Async Option A; IN_APP+EMAIL only; no SMS |
| Stale cached PDF after rare data fix | P5 forbids line mutation post-IN_REVIEW; void deletes cache |
| ACCOUNTANT bulk export of salaries | CSV denied for ACCOUNTANT |
| Scope creep into tax/accounting | Explicit non-goals; reviewers reject PRs that touch posting |

---

## 17. Step-by-step implementation order

1. **M1 — Schema + permissions + employee queries** (no UI PDF yet)  
2. **M2 — Employee portal UI** (HTML payslip list/detail)  
3. **M3 — PDF artifact + download routes** (employee + admin)  
4. **M4 — Employee notify on pay** + void artifact cleanup  
5. **M5 — Admin reports + CSV + advance register + docs**  

Do not start M3 before M1 ownership queries are solid.  
Do not emit employee notify before employee routes exist (href must resolve).

---

## 18. Acceptance criteria

- [x] Employee with profile sees only own `PAID` payslips at `/payroll`
- [x] Employee without profile cannot access payslip APIs (FORBIDDEN/redirect)
- [x] Payslip amounts match frozen `PayrollLine` / items
- [x] PDF downloads for owner; other employee’s `lineId` is undisclosed
- [x] VOIDED run payslips inaccessible; cached artifacts removed best-effort
- [x] `PAYROLL_PAYSLIP_READY` emitted after pay; admin `PAYROLL_PAID` unchanged
- [x] Admin summary and historical payroll pages work for payroll admin roles
- [x] UTF-8 BOM CSV summary/line/advance exports; ACCOUNTANT denied
- [x] Advance recovery register links snapshot recoveries to runs/periods
- [x] Access events recorded for view/download
- [x] No finance/posting/transition changes except void cleanup hook
- [x] `tsc --noEmit` + changed-file eslint pass
- [x] Docs updated through P5 completion

---

## 19. Documentation updates required

| Doc | Update |
|-----|--------|
| `docs/canon/progress.md` | P5 in progress → complete when shipped; readiness |
| `docs/canon/handoff.md` | Point to this plan; next milestone after P5 |
| `docs/canon/implementation-plan.md` | Mark P5 checklist as work proceeds |
| `docs/canon/project-spec.md` | P5 description: self-service + reports (not only “exports”) |
| `docs/architecture/architecture-decisions.md` | Brief pointer if new ADR not needed |
| `ADR-022` | Mark P5 scope shipped when done; note payslip-from-snapshot + PAID-only |
| This file | Status → COMPLETE · CODE WRITTEN: YES at end |

**Optional ADR-023** only if PDF/storage decisions need a standalone record; otherwise this plan + ADR-022 amendment is enough.

---

## 20. Exact implementation prompt for Milestone 1

```
Begin Payroll P5 — Milestone 1 (schema + self-service permissions + employee queries).

CONTEXT:
- docs/features/payroll/payroll-p5-implementation-plan.md is FINAL for planning.
- Payroll P1–P4 COMPLETE. Do NOT implement PDF, UI pages, CSV, admin reports, or employee notify yet.

Implement M1 only:

1) Prisma (additive migration):
   - NotificationEventKey.PAYROLL_PAYSLIP_READY
   - enum PayrollAccessEventType { PAYSLIP_VIEWED, PAYSLIP_DOWNLOADED }
   - models PayslipArtifact, PayrollAccessEvent
   - relations on PayrollLine + User
   - migrate + generate

2) Permissions:
   - lib/services/payroll/self-service/permissions.ts
   - assert session user has EmployeeProfile; assert line ownership
   - Extend lib/services/payroll/permissions.ts with canExportPayroll
     (SUPER_ADMIN | HR_MANAGER | FINANCE_MANAGER) — unused by routes yet OK

3) Queries:
   - lib/services/payroll/self-service/queries.ts
   - listMyPayslips / getMyPayslip — only run.status === PAID
   - Paginated; return line + items + period + runNumber + paidAt
   - Zod query schemas in lib/validations/payroll.ts

4) Thin API (no PDF):
   - GET /api/payroll/payslips
   - GET /api/payroll/payslips/[lineId]
   - Services enforce ACL; record PAYSLIP_VIEWED on detail get

5) Catalog stub:
   - Add PAYROLL_PAYSLIP_READY to notifications catalog + FA constants
   - Do NOT emit yet

Verify: prisma migrate, generate, tsc --noEmit, eslint.
Update docs/canon/progress.md + docs/canon/handoff.md to note M1 in progress/done.
STOP. Do not start M2 UI until M1 accepted.
```

---

## Incremental milestones (quick reference)

| Milestone | Scope | Exit |
|-----------|--------|------|
| **M1** | Schema + catalog/validation foundation | ✅ COMPLETE |
| **M2** | Employee services/APIs + `/payroll` UI | ✅ COMPLETE |
| **M3** | pdfkit + artifact + PDF route/action | ✅ COMPLETE |
| **M4** | `notifyPayrollPayslipReady` + void artifact cleanup | ✅ COMPLETE |
| **M5** | Admin reports, CSV, advance register, docs closeout | ✅ COMPLETE |

---

## Final recommendations

| Question | Answer |
|----------|--------|
| Can P5 start now? | **YES** |
| Need ledger changes? | **NO** |
| Need new Role? | **NO** — capability via `EmployeeProfile` |
| Payslip recalculation? | **NO** — snapshots only |
| PDF now or HTML-only? | **PDF in M3** after HTML portal M2 |
| Employee SMS on pay? | **Defer** |
| Admin reports in P5? | **YES** (secondary, M5) |

---

## P5 IMPLEMENTATION COMPLETE: YES
