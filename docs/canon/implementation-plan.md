# Implementation Plan — Status

> Living status: `docs/canon/progress.md`.  
> **Core ERP/CRM: COMPLETE (2026-07-18 production readiness audit).**  
> **Notifications: COMPLETE.**  
> **Payroll P1–P5: COMPLETE.**  
> **Daily Operations P1–P5: COMPLETE.**  
> **CRM Admin M1–M4: COMPLETE.**
> **Ticket SLA (ADR-044): COMPLETE** (2026-07-31) — 7-day overdue proxy retired.
> **Finance Phase 2 M1–M4: COMPLETE.**
> **Cashflow Forecast (ADR-045): COMPLETE** (2026-07-31) — UI + live verify.
> **Search & Global Audit M0–M4: COMPLETE.**
> **Global Search M0–M2: COMPLETE** (M3 optional; M4 docs pending).

---

# Notifications Module — SHIPPED

N1–N4 complete. **N4b COMPLETE** (delivery observability/ops + optional
IPPanel/Faraz SMS with env fallback). See ADR-018…021 and
`docs/features/notifications/notifications-n4b-implementation-plan.md`.

---

# Daily Operations Module — SHIPPED

**Plan:** `docs/features/operations/operations-p5-implementation-plan.md`  
**ADR:** ADR-023 in `docs/architecture/architecture-decisions.md`

| Phase | Status | Code written |
|-------|--------|--------------|
| P1–P4 Core missions + site visits | ✅ COMPLETE | YES |
| P5 Calendar, reports and CSV | ✅ COMPLETE | YES |

P5 delivers:

- Permission-scoped Jalali month/list calendar
- Project, inspector, status and event-kind filters
- Unscheduled mission panel and event detail drawer
- Mission/site-visit summary, overdue, project and inspector workload reports
- Streaming UTF-8 BOM CSV exports for summary, overdue missions and workload
- No schema migration and no cross-domain integration

---

# Payroll Module — Bounded Context

**ADR:** `docs/architecture/ADR-022-payroll-domain-boundaries-and-ledger-bridge.md`

| Phase | Status | Code written |
|-------|--------|--------------|
| P1 Foundation | ✅ COMPLETE | YES |
| P2 Payroll Engine | ✅ COMPLETE | YES |
| P3 Approval Workflow | ✅ COMPLETE | YES |
| P4 Accounting Integration | ✅ COMPLETE | YES |
| P5 Employee Self-Service, Reporting & Exports | ✅ COMPLETE | YES |

---

## P1 — Foundation ✅ COMPLETE (2026-07-17)

### Delivered
- [x] Roles `HR_MANAGER`, `FINANCE_MANAGER`
- [x] `EmployeeProfile`, `CompensationProfile`, `CompensationComponent`, `SalaryAdvance`, `PayrollPeriod`
- [x] Services + APIs + admin UI
- [x] Seed demo users/profiles
- [x] Migration `20260717100000_payroll_p1_foundation`
- [x] `tsc --noEmit` + eslint pass

### Exit criteria (met)
- CRUD employee profiles  
- Create/edit compensation with components  
- Create/update advances (PENDING→DISBURSED/VOIDED/SETTLED)  
- Create period; open/close  
- No runs / no ledger posts  

---

## P2 — Payroll Engine · STATUS: ✅ COMPLETE · CODE WRITTEN: YES (2026-07-17)

### Goal
Generate `PayrollRun` + `PayrollLine` snapshots from active compensation and advances.

### Dependencies
- P1 complete ✅  
- ADR-022 Q1/Q4/Q5 locked ✅ (Jalali keys; manual tax; active employees only)

### Checklist
- [x] Enums: `PayrollRunStatus`, `PayrollRunEventType` (+ line item enums)
- [x] Models: `PayrollRun`, `PayrollLine`, `PayrollLineItem`, `PayrollRunEvent`
- [x] `generatePayrollRun` service (snapshot; exclude inactive)
- [x] Sequential `runNumber` (`PAY-000001`)
- [x] Admin UI: create run, generate, line table, pre-lock adjust
- [x] Notification `PAYROLL_GENERATED`
- [x] Idempotent regenerate rules from DRAFT only

### Acceptance criteria
- [x] Active employees get lines with gross/net per rules  
- [x] Totals match sum of lines  
- [x] Cannot generate into CLOSED period  
- [x] `tsc` + eslint pass  

---

## P3 — Approval Workflow · STATUS: COMPLETE · CODE WRITTEN: YES

### Goal
`GENERATED → IN_REVIEW → APPROVED → LOCKED` (+ reject, void, reopen).

### Dependencies
- P2 complete ✅

### Checklist
- [x] Status transitions SSoT (`runs/transitions.ts`)
- [x] Approve/reject/lock/void/reopen services
- [x] REST APIs + server actions
- [x] Timeline UI (event types + reason/meta)
- [x] `PAYROLL_APPROVED` notify
- [x] Lines immutable once ≥ `IN_REVIEW` (service-enforced)

### Risks
- Skip-ahead status bugs — mitigated by SSoT + `updateMany` guards  
- Reopen vs audit clarity — events remain audit trail; reopen clears lock actor fields  

### Acceptance criteria
- [x] Illegal transitions throw VALIDATION/CONFLICT  
- [x] Event log complete for each transition  
- [x] SUPER_ADMIN-only reopen  
- [x] Admin UI workflow controls on run detail  

---

## P4 — Accounting Integration · STATUS: COMPLETE · CODE WRITTEN: YES

### Goal
`payPayrollRun` posts one aggregate `Transaction` (`source=PAYROLL`, `STAFF_SALARY`) idempotently.

### Dependencies
- P3 LOCKED status  
- Finance Phase 1 void semantics (ADR-017)

### Checklist
- [x] `TransactionSource.PAYROLL`  
- [x] `Transaction.payrollRunId` `@unique`  
- [x] `posting.ts` + pay action/API/UI  
- [x] Void paid run soft-voids linked transaction atomically  
- [x] `PAYROLL_PAID` notify payroll admin roles  
- [x] Finance UI treats PAYROLL transactions as read-only  

### Risks
- Double pay  
- Net vs gross amount mismatch with finance reports  

### Acceptance criteria
- [x] Second pay fails with CONFLICT; no duplicate transaction  
- [x] Finance aggregates include active payroll expenses  
- [x] Void chain works atomically  
- [x] Paid actor/date and ledger transaction visible on run detail  

---

## P5 — Employee Self-Service, Reporting & Exports · STATUS: COMPLETE · CODE WRITTEN: YES

### Goal
Period summaries, department breakdown, employee payslips, CSV.

### Dependencies
- P4 paid runs for payment history (summaries can start earlier on GENERATED+)

### Checklist
- [x] Admin summary, historical payroll, and advance recovery report pages
- [x] `/payroll` self-service payslip (capability via `EmployeeProfile`)
- [x] Private cached PDF download + access audit
- [x] Employee payslip-ready notification + void artifact lifecycle
- [x] UTF-8 BOM CSV exports (summary, lines, advance register)

### Risks
- PII in exports  
- Jalali display vs stored dates  

### Acceptance criteria
- [x] Employee sees only own PAID lines
- [x] Monthly summary available without spreadsheet
- [x] Masked bank fields never expand to raw IBAN
- [x] Report reads allow payroll admin roles; exports exclude ACCOUNTANT

---

# CRM Admin (Organizations) — SHIPPED

**Plan:** `docs/features/crm-admin/crm-admin-implementation-plan.md`  
**ADR:** ADR-024 in `docs/architecture/architecture-decisions.md`

| Milestone | Status | Code written |
|-----------|--------|--------------|
| M1 Company/project services and APIs | ✅ COMPLETE | YES |
| M2 Organization admin UI | ✅ COMPLETE | YES |
| M3 Project assignments | ✅ COMPLETE | YES |
| M4 Department operators + closeout | ✅ COMPLETE | YES |

M4 preserves the existing ticket routing implementation and only administers
its `DepartmentOperator` rows. The final-operator invariant is enforced in a
serializable transaction. An additive migration adds `Department.isActive`.

---

# Dashboard & Insights — SHIPPED

**Plan:** `docs/features/dashboard/dashboard-implementation-plan.md`  
**ADR:** `docs/architecture/ADR-025-dashboard-composition-and-caching.md`
(+ ADR-026 chart rendering; **ADR-042 Today’s Activity M6**)

| Milestone | Status | Code written |
|-----------|--------|--------------|
| M1 Composition shell + existing widgets | ✅ COMPLETE | YES |
| M2 Ticket + organization aggregates | ✅ COMPLETE | YES |
| M3 Short cache + chart DTOs + summary API | ✅ COMPLETE | YES |
| M4 Polish + accessibility + closeout | ✅ COMPLETE | YES |
| M5 Chart rendering (recharts) | ✅ COMPLETE | YES |
| M6 Today’s Activity (page views / signups / tickets) | ✅ COMPLETE | YES |

Dashboard is role-composed and server-rendered. Its 45-second cache is
user/role/month keyed, FIELD_INSPECTOR bypasses caching, and all sensitive
loaders preserve domain ACL. M6 reuses `WebsiteAnalyticsEvent` page views and
domain User/Ticket counts; client refresh polls the existing summary API on
the same TTL. No analytics warehouse or schema migration for M6.

---

# ERP Analytics (ADR-043) — SHIPPED

**ADR:** `docs/architecture/ADR-043-erp-analytics-capture-and-permission.md`  
**Related:** ADR-035 (Website capture), ADR-037 (`analytics.read`), ADR-042
(dashboard Today’s Activity composition)

| Milestone | Status | Code written |
|-----------|--------|--------------|
| Capture enrichment + consent visitor cookie | ✅ COMPLETE | YES |
| `GET /api/admin/analytics` + `analytics.read` | ✅ COMPLETE | YES |
| `/admin/analytics` UI + app nav | ✅ COMPLETE | YES |

First-party `WebsiteAnalyticsEvent` gains nullable identity/source/device
fields (migration `20260730200000_website_analytics_enrichment`). Unique
visitors require consent-gated `kds_vid`. ERP page is Option A ACL: holding
`analytics.read` unlocks full aggregates (page views + org-wide signups/
tickets). No separate analytics warehouse. CMS website analytics ACL unchanged.
Dashboard M6 widget gates (ADR-042) unchanged.

---

# Ticket SLA + Escalation (ADR-044) — SHIPPED

**ADR:** `docs/architecture/ADR-044-ticket-sla-and-escalation.md`  
**Plan:** `docs/features/tickets/ticket-sla-implementation-plan.md`

| Milestone | Status | Code written |
|-----------|--------|--------------|
| Schema + policy (`dueAt` / `dueAtSource` / dept hours) | ✅ COMPLETE | YES |
| Sweep cron + Option A escalate notifications | ✅ COMPLETE | YES |
| Dashboard dueAt KPIs/charts (proxy retired) | ✅ COMPLETE | YES |
| UI chips, dept form, live verify | ✅ COMPLETE | YES |

Replaces the temporary **7-day non-closed age proxy** for ticket overdue KPIs.
Null `dueAt` = un-SLA'd (excluded). Cron: `POST /api/cron/tickets/sla-sweep`
alongside notification dispatch. Ops note (not part of this feature):
`docs/ops/incident-cron-middleware-auth-bypass.md`.

---

# Finance Phase 2 — SHIPPED

**Plan:** `docs/features/finance/finance-p2-implementation-plan.md`
**ADR:** ADR-027 in `docs/architecture/architecture-decisions.md`

| Milestone | Status | Code written |
|-----------|--------|--------------|
| M1 Streaming CSV services and APIs | ✅ COMPLETE | YES |
| M2 Shared HTML/CSV filters and aggregation | ✅ COMPLETE | YES |
| M3 Filter-preserving export UI | ✅ COMPLETE | YES |
| M4 Documentation and ADR closeout | ✅ COMPLETE | DOCS ONLY |

Finance Phase 2 delivers filter-aligned HTML reports and Excel-compatible,
UTF-8 BOM streaming CSV for transaction lines and monthly summaries. Finance
roles, including ACCOUNTANT, can access reports and exports. No schema
migration was required.

Remaining debt: in-memory export loading and optional ledger export shortcuts.
Pending-check due-date semantics resolved in ADR-045. CSV helpers consolidated
to `lib/utils/csv-stream.ts` (2026-07-18 readiness pass).

---

# Cashflow Forecast + Check Calendar (ADR-045) — SHIPPED

**Plan:** `docs/features/finance/cashflow-forecast-implementation-plan.md`  
**ADR:** `docs/architecture/ADR-045-cashflow-forecast-and-check-calendar.md`

Deterministic forecast + check calendar (page + APIs), pending-check report
fix, dashboard teaser. **No migration.** Live verify 2026-07-31. Local
feature-flag note: `docs/ops/local-dev-site-features.md`.

---

# Search & Global Audit — SHIPPED

**Plan:** `docs/features/search-audit/search-audit-implementation-plan.md`  
**ADR:** ADR-028

M0–M4 complete: hybrid `AuditEvent` ledger, SUPER_ADMIN feed + CSV export,
dual-write, gap-domain emissions, profile activity, retention ops entrypoint.

---

# Global Search & Discovery — M0–M2 SHIPPED

**Plan:** `docs/features/global-search/global-search-implementation-plan.md`  
**ADR:** ADR-029

| Milestone | Status |
|-----------|--------|
| M0–M2 Federated search + exact priority + UX | ✅ COMPLETE |
| M3 Optional SearchDocument / FTS | ❌ Deferred (product) |
| M4 Docs closeout | ❌ Pending |

---

# Recommended next modules

Canonical post-v1 candidate backlog (ranked large features + quick wins):
**`docs/canon/product-roadmap-v2-candidates.md`** (2026-07-28). Status pointer:
`docs/canon/progress.md` → Recommended Next Step.

1. **Preferred product path:** Cashflow forecast → Ops Kanban → Project
   Command Center → Employee self-service hub (Ticket SLA **SHIPPED** —
   ADR-044; see candidate doc for remaining #2–#10 + quick wins)
2. **Global Search M3 (optional)** — measure federation first; FTS needs ADR
   amendment + kickoff; or Global Search M4 docs closeout
3. Optional: notification delivery CSV follow-on; Website accepted debt
   (privacy/terms, slug detail pages)
4. Audit follow-ons (manager feeds / detail / FTS / SYSTEM / backfill) only with
   an explicit ADR amendment
5. On deploy: confirm production secrets (`AUTH_SECRET`, `CRON_SECRET`,
   SMS, SMTP); rotate if session material was ever exposed; **verify cron
   middleware allowlist** —
   `docs/ops/incident-cron-middleware-auth-bypass.md`

---

# Process

1. Complete phase exit criteria before starting the next.  
2. Update `progress.md` + `handoff.md` when a phase ships.  
3. No P2+ code until explicitly approved.
