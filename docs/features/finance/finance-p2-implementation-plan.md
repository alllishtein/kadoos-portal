# Finance Phase 2 & Remaining-Modules Product Audit

> **Status:** FINANCE PHASE 2 COMPLETE · M1–M4 COMPLETE
> **Date:** 2026-07-17  
> **Authority:** Full product audit after User Admin M1–M3; `docs/canon/project-spec.md`,
> `docs/canon/progress.md`, `docs/canon/implementation-plan.md`, `docs/canon/handoff.md`,
> `docs/architecture/architecture-decisions.md` (ADR-001…025)  
> **Result:** Shared HTML/CSV report filtering, streaming exports, and
> finance-role report access shipped without a migration.
> **Next:** Search & Global Audit design — ADR before code.

---

## 0. Platform snapshot (completed)

| Module | Status |
|--------|--------|
| Authentication (OTP + Auth.js) | COMPLETE |
| Recruitment + review | COMPLETE |
| CRM / Ticketing | COMPLETE |
| Daily Operations P1–P5 | COMPLETE |
| Finance Phase 1 (manual ledger) | COMPLETE |
| Payroll P1–P5 | COMPLETE |
| Notifications N1–N4 | COMPLETE (N4b deferred) |
| CRM Admin M1–M4 | COMPLETE |
| Dashboard & Insights M1–M4 | COMPLETE |
| User Administration M1–M3 | COMPLETE (M4 optional) |

**Overall readiness (docs):** 97 / 100. Core internal-ops domains ship; remaining
work is enhancement, export parity, platform search/audit, and optional polish.

---

## 1. Remaining areas — full audit

### 1.1 Finance Phase 2 — CSV exports & reporting enhancements

| Dimension | Assessment |
|-----------|------------|
| **1. Current status** | **COMPLETE.** Finance Phase 1 CRUD/void/files plus Phase 2 shared filters, HTML reports, `transactions.csv`, `financial-summary.csv`, and ACCOUNTANT report/export access. |
| **2. Missing capabilities** | No required P2 scope remains. Optional debt is tracked in §3.6. |
| **3. Dependencies** | Finance Phase 1 services ✅; payroll/ops UTF-8 BOM streaming CSV pattern ✅; `assertReportsAccess` / `canAccessFinance` ✅; no new domain models required. |
| **4. Risks** | PII/amount leakage via over-broad export ACL; formula-injection in Excel (`=`); large date ranges OOM if non-streaming; voided/payroll rows included inconsistently; Jalali label vs UTC `createdAt` confusion. |
| **5. Recommended order** | **Shipped.** Search & Global Audit design is next. |
| **6. Suggested milestones** | See §3 (M1–M4). |
| **7. Migrations** | **None** for core CSV. Optional later: `dueAt`/period close — out of P2. |

**Outcome:** Accountants and finance managers can filter HTML reports and
download matching Excel-compatible CSV without re-keying report data.

---

### 1.2 Search & Global Audit

| Dimension | Assessment |
|-----------|------------|
| **1. Current status** | Domain `*Event` tables exist (ticket, recruitment, finance, ops, payroll run/access). Per-module list filters exist. **No** cross-domain search index, unified audit UI, or retention policy. CRM Admin and User Admin deferred mutation audit to this track. |
| **2. Missing capabilities** | Global query across tickets/recruitment/ops/finance/users; actor/time filters; export of audit slices; optional `UserEvent` / org-membership events; retention/redaction rules. |
| **3. Dependencies** | Stable domain event shapes ✅; User Admin M1–M3 ✅ (actors identifiable); Finance/ops/payroll exports as precedents. Needs **new ADR** before code. |
| **4. Risks** | Premature indexing (Postgres full-text vs external); PII in search results; ACL widening across departments; performance on unindexed `meta` JSON; scope explosion into observability. |
| **5. Recommended order** | **Second** — start ADR design after Finance P2 M1 (or in parallel as design-only). |
| **6. Suggested milestones** | S1 ADR + entity catalog; S2 read API + SUPER_ADMIN UI for event fan-in; S3 optional UserEvent/org events; S4 retention + CSV. |
| **7. Migrations** | **Likely yes** if unified `AuditEvent` or `UserEvent` / membership events; **maybe no** if v1 is a federated read over existing `*Event` tables only. |

---

### 1.3 User Administration M4 — lifecycle audit closeout

| Dimension | Assessment |
|-----------|------------|
| **1. Current status** | M1–M3 complete (CRUD, role/promote, soft `isActive`, session freshness, named memberships, serializable last-SUPER_ADMIN guards). Plan: `docs/features/user-admin/user-admin-implementation-plan.md`. |
| **2. Missing capabilities** | Optional append-only `UserEvent` timeline; ADR-026; docs mark User Admin fully complete. |
| **3. Dependencies** | User Admin M1–M3 ✅; ADR-006 event pattern ✅. |
| **4. Risks** | Duplicate effort if Search/Audit soon adds a global bus; over-building audit before retention policy. |
| **5. Recommended order** | **Defer** unless compliance requires role-change history **before** Search. Prefer folding UserEvent into Search S3. |
| **6. Suggested milestones** | Option A: docs-only closeout (zero migration). Option B: `UserEvent` + ADR-026 in one small milestone. |
| **7. Migrations** | Option A: **no**. Option B: **yes** (additive `UserEvent` + enum). |

---

### 1.4 Notifications N4b — delivery admin dashboard

| Dimension | Assessment |
|-----------|------------|
| **1. Current status** | N1–N4 complete: inbox, prefs, emit hooks, SMS/SMTP providers, atomic `PENDING→SENDING→SENT/FAILED` dispatch, cron + manual SUPER_ADMIN trigger. |
| **2. Missing capabilities** | Delivery queue UI (filter by status/channel/event); retry controls; gateway metrics; extra SMS gateways. |
| **3. Dependencies** | Dispatch tables + `processDispatchBatch` ✅. |
| **4. Risks** | Exposing masked vs raw destinations; unsafe manual re-send; ops dependency on cron misdiagnosed as product bug. |
| **5. Recommended order** | **Later / optional** — only when production SMS failure rate justifies UI. |
| **6. Suggested milestones** | N4b-1 queue list/detail; N4b-2 retry + stale recovery UX; N4b-3 optional second gateway. |
| **7. Migrations** | **None** expected for dashboard over existing delivery rows. |

---

### 1.5 Advanced analytics / chart rendering

| Dimension | Assessment |
|-----------|------------|
| **1. Current status** | Dashboard M1–M4 ships role-composed KPIs, 45s cache, chart-ready DTOs, summary API. **No chart library / no rendered charts.** |
| **2. Missing capabilities** | Client chart rendering; deeper cross-module trends; SLA-based ticket overdue (today: 7-day age proxy). |
| **3. Dependencies** | ADR-025 DTOs ✅; domain report services ✅. |
| **4. Risks** | Library lock-in; cache/ACL regressions; treating dashboard as analytics warehouse. |
| **5. Recommended order** | **Optional follow-on** after Finance P2 (or after Search if exec charts are prioritized). |
| **6. Suggested milestones** | A1 library spike + ADR amendment; A2 render existing DTOs; A3 optional ticket `dueAt` (migration). |
| **7. Migrations** | Charts: **no**. True ticket SLA: **yes** (`dueAt` / SLA model). |

---

### 1.6 Public marketing site

| Dimension | Assessment |
|-----------|------------|
| **1. Current status** | Public surfaces: login + cooperate wizard only. Spec lists full home/about/contact port of static HTML as future. |
| **2. Missing capabilities** | Marketing pages, brand landing, contact forms, SEO content. |
| **3. Dependencies** | Design system tokens ✅; content/assets from prior WordPress/static site. |
| **4. Risks** | Dilutes internal-ops focus; content ownership; bilingual/SEO scope creep. |
| **5. Recommended order** | **Lowest internal-ops priority.** |
| **6. Suggested milestones** | PM1 home; PM2 about/contact; PM3 SEO polish. |
| **7. Migrations** | **None** (static/content routes). |

---

### 1.7 Observability (platform)

| Dimension | Assessment |
|-----------|------------|
| **1. Current status** | Domain events + notification delivery states; scripted N4 verify tools; no APM/metrics dashboard called out as a product module. |
| **2. Missing capabilities** | Structured error budgets, cron health, export of dispatch failure rates; overlap with N4b and Search. |
| **3. Dependencies** | Hosting/ops choices outside app schema. |
| **4. Risks** | Building an in-app “observability product” instead of using host metrics. |
| **5. Recommended order** | Treat as **ops/infra + N4b**, not a separate product epic. |
| **6. Suggested milestones** | Fold into N4b and deploy runbooks. |
| **7. Migrations** | **None** for app-level dashboards over existing tables. |

---

### 1.8 Phase 2 vision (spec §11 — do not build yet)

| Item | Notes |
|------|-------|
| Per-company ticket queues / ledgers | Holding-entity isolation — large ADR |
| Project identification matrix | Case + zone + legal role → assignee |
| Separate talent DB | Beyond cooperation submissions |
| Multi-step registration wizard | Engineer vs owner/builder (`accountKind` unused) |

These remain **explicitly out of scope** until product re-opens Phase 2 vision.

---

## 2. Ranking & recommendation

| Rank | Area | Value | Effort | Ship now? |
|------|------|-------|--------|-----------|
| **1** | **Finance Phase 2 (CSV + report filters)** | **High** | **Low–Med** | **YES** |
| 2 | Search & Global Audit | High (strategic) | High | Design ADR next |
| 3 | User Admin M4 (optional) | Medium (compliance) | Low | Only if audit required now |
| 4 | Dashboard chart rendering | Medium | Medium | Optional |
| 5 | Notifications N4b | Medium when SMS fails | Medium | Optional |
| 6 | Public marketing | Low (internal portal) | Medium | Later |
| 7 | Observability epic | Overlaps N4b/infra | — | Not a product epic |

**Decision:** Finance Phase 2 shipped. Do not start Search code until its ADR is
accepted. Park User Admin M4 unless compliance requires `UserEvent` first.

---

## 3. Finance Phase 2 — implementation plan

### 3.1 Goals

1. Accountants and finance report roles can download **Excel-compatible UTF-8 BOM CSV** for ledger lines and report aggregates without leaving the portal.
2. Reuse payroll/ops streaming CSV helpers (BOM, cell escaping, formula injection guard).
3. Preserve Finance Phase 1 void semantics and payroll-sourced row read-only rules.
4. No schema migration; no double-entry GL; no ticket/mission hard FKs.

### 3.2 Non-goals

- Search / global audit
- Chart library
- Accounting periods / fiscal close
- Per-company ledger isolation (Phase 2 vision)
- Changing void rules or PAYROLL posting
- PDF statements

### 3.3 ACL (M1–M4 locked)

| Action | Roles |
|--------|-------|
| List/create/update/void finance | ACCOUNTANT, FINANCE_MANAGER, SUPER_ADMIN |
| HTML reports + CSV exports (P2) | ACCOUNTANT, FINANCE_MANAGER, SUPER_ADMIN (`canAccessFinance` / `canExportFinance`) |
| Dashboard finance-trend widget | SUPER_ADMIN, FINANCE_MANAGER (`canAccessFinancialReports`) |

M3 aligns HTML report page access with export ACL so ACCOUNTANT can filter and
download. Dashboard chart gate remains manager-only.

### 3.4 Deliverables

| Export | Contents | Filters |
|--------|----------|---------|
| Ledger lines | `transactionNumber`, type, source, categories, amount, payment method, check due, company, project, description, createdAt, voided flag | date range, type, source, company, project, voided include/exclude |
| Summary by month | month, income, expense, net | same report window |
| Breakdown | category / company / project totals | report window |
| Pending checks | number, amount, due date, company | as-of date |

### 3.5 Milestones

#### M1 — Export services + streaming routes · CODE: YES · ✅ COMPLETE

- [x] `lib/services/financial/reports/csv.ts` — BOM streaming helpers
- [x] `lib/services/financial/reports/export.ts` — ledger + summary CSVs
- [x] `getFinanceReports` relocated to `reports/bundle.ts` (package `reports/`)
- [x] Routes: `/api/admin/financial/reports/export/transactions` and `.../summary`
- [x] `financeExportFilterSchema` aliases + `source` / `status`
- [x] `assertFinanceAccess` (SUPER_ADMIN, FINANCE_MANAGER, ACCOUNTANT)
- [x] Formula escaping, voided exclusion default, PAYROLL rows as ledger facts
- [x] Jalali dates; `Cache-Control: private, no-store`
- [x] `tsc --noEmit` + scoped eslint pass

**Exit (met):** Finance roles can `GET` CSV with correct BOM; HR/external forbidden.

#### M2 — Report filter enhancements · CODE: YES · ✅ COMPLETE

- [x] Shared `parseFinanceReportQuery` / `buildFinanceReportWhere` for HTML + CSV
- [x] Shared `aggregateFinanceReports` so monthly totals match
- [x] Default rolling 12-month window when `from`/`to` omitted (backward compatible)
- [x] Max range 36 months; invalid / inverted dates → VALIDATION
- [x] HTML `/admin/financial-reports` filter form (`from`/`to`/`type`/`category`/`status`/`source`)
- [x] Jalali month keys for HTML and summary CSV
- [x] Reports JSON API accepts the same query string
- [x] No export buttons (deferred to M3); no migration

**Exit (met):** Filtered HTML reports and CSV share the same query builder.

#### M3 — Admin UI export links · CODE: YES · ✅ COMPLETE

- [x] `FinanceExportLinks` (payroll/ops pattern) on `/admin/financial-reports`
- [x] Links to existing export routes with active `from`/`to`/`type`/`category`/`status`/`source`
- [x] Persian labels; wrap-friendly layout; no client-side CSV
- [x] ACCOUNTANT can open reports page + see export links (`canAccessFinance` /
  `canExportFinance`); API still `assertFinanceExportAccess`
- [x] Ledger «گزارش‌ها» link shown to all finance roles
- [x] No new APIs; no migration

**Exit (met):** Finance roles download CSVs from UI without API tools.

#### M4 — Docs closeout · DOCS ONLY · ✅ COMPLETE

- [x] Update `progress.md`, `handoff.md`, `implementation-plan.md`, and
  `project-spec.md` (Phase 1 “no exports” → P2 shipped)
- [x] ADR-027 records shared filtering, streaming CSV, and finance export ACL
- [x] Mark Finance Phase 2 complete
- [x] Record remaining technical debt
- [x] No product code or migration

**Exit (met):** Docs reflect export parity with payroll/operations.

### 3.6 Risks & mitigations

| Risk | Mitigation |
|------|------------|
| Large unscoped export | Shared filter resolver defaults to 12 months and caps explicit ranges at 36 months |
| Formula injection | Prefix `=`/`+`/`@` cells (payroll pattern) |
| ACCOUNTANT export ACL drift vs payroll | Documented M1 product decision: finance exports use `assertFinanceAccess` |
| Voided rows confuse bank reconcile | Default exclude voided; optional `includeVoided` |
| Drift from HTML totals | Single query builder for HTML + CSV |

### Remaining technical debt

- CSV encoding/escaping helpers are duplicated across finance, payroll, and
  operations.
- Queries materialize matching rows in memory before the response stream emits
  them; the HTTP response is streamed, but database reads are not cursor-based.
- Pending checks inherit the report transaction `createdAt` range; a future
  product decision may instead define pending-check visibility solely by due
  date.
- Direct export shortcuts on the ledger list are optional; the reports page is
  the supported export entry point.

### 3.7 Migration requirements

| Need | Required? |
|------|-----------|
| Core CSV exports | **No** |
| Date-range report filters | **No** |
| New indexes | **No** (existing `createdAt` / `checkDueDate` / `companyId` / `voidedAt` indexes suffice) |
| Fiscal periods | Out of scope |

### 3.8 Acceptance criteria

- [x] Ledger CSV streams UTF-8 BOM; Excel opens Persian headers correctly (M1)
- [x] Report CSVs match HTML aggregates for the same filters (M2 shared builder)
- [x] Export ACL: SUPER_ADMIN / FINANCE_MANAGER / ACCOUNTANT; others 403 (M1)
- [x] Voided rows excluded by default (M1)
- [x] PAYROLL-sourced expenses appear in ledger export as read-only facts (M1)
- [x] Fixed 12-month hard-code removed; default window via shared resolver (M2)
- [x] UI export links preserve active filters (M3)
- [x] ACCOUNTANT can access reports and exports (M3)
- [x] `tsc --noEmit` + scoped eslint pass (M1–M4)
- [x] No Prisma migration in the P2 track

### 3.9 Implementation readiness

| Question | Answer |
|----------|--------|
| Schema blockers? | **None** |
| CSV pattern exists? | **YES** (payroll/ops; finance M1 local copy) |
| Report queries exist? | **YES** (shared filters + aggregate) |
| UI mount points? | **YES** — filter form on reports; export links = M3 |
| Migration to start? | **NO** |
| Adjacent modules complete? | **YES** |
| **M1–M4 complete?** | **YES — FINANCE PHASE 2 COMPLETE** |

### READY or NOT READY

**COMPLETE** — no further product code or schema work is required for Finance
Phase 2.

---

## 4. Suggested overall roadmap (post-audit)

```
Complete→ Finance P2 M1–M4
Next    → Search & Global Audit ADR (+ optional federated v1)
Optional→ User Admin M4 Option B only if compliance blocks Search wait
Later   → Dashboard charts / N4b / marketing (priority by ops pain)
Never yet→ Spec §11 Phase 2 vision without new product approval
```

---

## 5. Process

1. Finance Phase 2 is closed; new finance scope requires a separately approved
   phase or ADR amendment.
2. Preserve shared HTML/CSV filter semantics and finance-role export ACL.
3. Additive migrations only if a future finance period model is approved.
