# Kadoos Portal — Implementation Progress

> Last updated: 2026-07-17  
> Repo: `kadoos-portal/`  
> **Notifications: COMPLETE (N1–N4)**  
> **Payroll: P1–P5 COMPLETE**  
> **Daily Operations: P1–P5 COMPLETE**  
> **CRM Admin: M1–M4 COMPLETE**  
> **Dashboard & Insights: M1–M4 COMPLETE**  
> **User Administration: M1–M3 COMPLETE** (M4 audit folded into Search M3)  
> **Finance Phase 2: COMPLETE (M1–M4)**  
> **Search & Global Audit: M0–M2 COMPLETE**

---

## Status Summary

| Status | Items |
|--------|--------|
| ✅ Completed | Foundation, Auth, Tickets, Recruitment, **Finance Phase 1–2**, **Daily Ops P1–P5**, Notifications N1–N4, **Payroll P1–P5**, **CRM Admin M1–M4**, **Dashboard M1–M4**, **User Admin M1–M3**, **Search & Global Audit M0–M2** |
| 🚧 In Progress | — |
| ❌ Planned | **Search & Global Audit M3–M4**, User Admin M4 (folded into audit M3), N4b, charts, Public marketing |

---

## Readiness

| Metric | Score |
|--------|-------|
| **Overall** | **98 / 100** |
| Payroll | **P1–P5 complete**: foundation, engine, approval, ledger bridge, employee payslips, reports and CSV |
| Daily Operations | **P1–P5 complete**: missions, visits, calendar, reports and CSV |
| CRM Admin | **COMPLETE (M1–M4)**: companies, projects, project assignments, departments/operators |
| Dashboard | **COMPLETE (M1–M4)**: role composition, KPIs, short-TTL cache, chart DTOs, summary API, accessible UI |
| User Admin | **M1–M3 complete**: APIs, session freshness, admin UI, named memberships and regression hardening |
| Finance P2 | **COMPLETE (M1–M4)**: shared filters, HTML reports, streaming CSV, accountant access |
| Search & Global Audit | **M0–M2 complete**: ADR-028; federated M1; additive `AuditEvent` ledger + atomic dual-write; SUPER_ADMIN feed prefers ledger |

---

## ✅ Completed

### Search & Global Audit M0–M2 — ADR + Federated Read + Ledger Dual-Write
**STATUS: M0–M2 COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/search-audit-implementation-plan.md`  
**ADR:** `docs/architecture-decisions/ADR-028-search-audit-ledger.md`

| Milestone | Scope | Status |
|-----------|-------|--------|
| M0 | Hybrid architecture, ACL, dual-write/retention/export decisions | ✅ DONE |
| M1 | SUPER_ADMIN-only federated read API and `/admin/audit` UI | ✅ DONE |
| M2 | `AuditEvent`, additive migration, atomic dual-write, feed prefers ledger | ✅ DONE |
| M3 | User/CRM/notification admin gaps and profile activity | ❌ NOT STARTED |
| M4 | Export and retention controls | ❌ NOT STARTED |

#### M2 delivered

- Additive migration `20260717210000_audit_event_ledger`: enums
  `AuditModule`, `AuditSensitivity`; model `AuditEvent` (no FK to domain
  parents; nullable actor `onDelete: SetNull`).
- Fields: `module`, `eventType`, `entityType`, `entityId`, `actorId?`,
  `actorName?`, `occurredAt`, `summary`, `searchText?`, `metadata?`,
  `sensitivity` (`PUBLIC` \| `INTERNAL` \| `SENSITIVE`), `createdAt`.
- Indexes: `occurredAt`, `[actorId, occurredAt]`, `[module, occurredAt]`,
  `[entityType, entityId, occurredAt]`, `[sensitivity, occurredAt]`.
- `lib/services/audit/events.ts` → `appendAuditEvent` (actor snapshot,
  summary, searchText).
- Synchronous dual-write from existing domain appenders (same DB
  transaction; failure rolls back domain event): tickets, recruitment,
  finance, missions, site visits, payroll runs, payroll access.
- Feed prefers `AuditEvent`; falls back to M1 federation only when the
  ledger is empty or `AUDIT_FEED_FEDERATED=1`.
- Domain entity timelines unchanged. No detail page, CSV export, free-text
  UI, User/CRM/notification emissions, or profile activity in M2.

Deferred modules (enum present, no writers yet): `USER_ADMIN`, `CRM_ADMIN`,
`NOTIFICATIONS`, `SYSTEM`.

---

### Finance Phase 2 M1–M4 — Reporting & CSV Exports
**STATUS: COMPLETE · CODE WRITTEN: YES**
**Plan:** `docs/finance-p2-implementation-plan.md`

| Milestone | Scope | Status |
|-----------|--------|--------|
| M1 | CSV helpers, export services, streaming export APIs | ✅ DONE |
| M2 | Shared HTML/CSV query builder, date-range defaults, report filters | ✅ DONE |
| M3 | Admin UI export links (filter-preserving) | ✅ DONE |
| M4 | Docs + ADR-027 closeout | ✅ DONE |

Delivered in M1:

- `lib/services/financial/reports/csv.ts` — UTF-8 BOM streaming CSV (payroll/ops pattern)
- `lib/services/financial/reports/export.ts` — `transactions.csv` + `financial-summary.csv`
- Existing `getFinanceReports` moved to `reports/bundle.ts` (directory package)
- Routes: `GET /api/admin/financial/reports/export/transactions` and `.../summary`
- Filters: `from`/`to` (aliases of `createdFrom`/`createdTo`), `type`, `category`,
  `status` (`ACTIVE`/`VOIDED`/`ALL`), `source`, plus existing list filter fields
- ACL: `assertFinanceAccess` — SUPER_ADMIN, FINANCE_MANAGER, ACCOUNTANT
- Jalali dates via `formatPersianDate` / Jalali month keys; private `no-store`
- No migration; no UI

Delivered in M2:

- `lib/services/financial/reports/filters.ts` — shared `parseFinanceReportQuery` /
  `buildFinanceReportWhere` (default 12-month window; max 36 months; invalid range → VALIDATION)
- `lib/services/financial/reports/aggregate.ts` — shared HTML + summary CSV aggregates
- HTML `/admin/financial-reports` accepts the same query filters; filter form (no export buttons)
- Month buckets are Jalali for HTML and CSV; fixed hard-coded 12-month query removed
- Reports API + `getFinanceReportsAction` pass through filters
- No migration; dashboard still calls `getFinanceReports(actor)` (default range)

Delivered in M3:

- `components/financial/export-links.tsx` — payroll/ops-style CSV links
- Reports page shows «خروجی خلاصه CSV» + «خروجی تراکنش‌ها CSV» with current query string
- Page + `getFinanceReports` open to finance roles (ACCOUNTANT included) for export UX
- Ledger «گزارش‌ها» link visible to all finance roles
- Dashboard finance-trend gate still `canAccessFinancialReports` (managers only)
- No new APIs; no migration

Delivered in M4:

- Finance Phase 2 marked complete across living product docs
- ADR-027 records shared filtering, streaming CSV, and finance export ACL
- Remaining debt recorded: duplicated CSV helpers, in-memory export loading,
  pending-check date semantics, and optional ledger export shortcuts
- No product code or migration
---

### User Administration M1–M3 — Lifecycle, Admin UI, Membership Details
**STATUS: M1–M3 COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/user-admin-implementation-plan.md`

| Milestone | Scope | Status |
|-----------|--------|--------|
| M1 | Services, REST APIs, SUPER_ADMIN ACL, session freshness | ✅ DONE |
| M2 | Admin UI + sidebar G-01 | ✅ DONE |
| M3 | Named membership details, safety UX, regression hardening | ✅ DONE |
| M4 | Optional UserEvent audit + ADR-026/docs closeout | ❌ NOT STARTED |

Delivered in M1:

- `lib/services/user-admin/**` — list/get/create/update/activate/deactivate/change-role/promote
- REST under `/api/admin/users/**` (SUPER_ADMIN only)
- Soft lifecycle via `User.isActive` (no hard delete, no migration)
- Guards: self-deactivate, last active SUPER_ADMIN demote/deactivate, self-demote
- Session freshness: JWT callback + `getCurrentUser` reload `role`/`isActive` from DB;
  inactive users lose access immediately; middleware no longer traps deactivated
  users in a `/login` bounce loop

Delivered in M2:

- Pages `/admin/users` and `/admin/users/[id]` (SUPER_ADMIN only)
- Components under `components/users/*` (table, filters, form, header, dialogs)
- Server actions `lib/actions/users.ts`
- Sidebar `G-01` enabled for SUPER_ADMIN
- Create via `?create=1`; role change / promote / activate-deactivate with Persian confirms
- Read-only membership counters with deep-links to organizations/payroll

Delivered in M3:

- User detail now names each operator department and assigned project, including
  active state, organization/company context, assignment date, and direct links
- Employee capability summary adds hire/termination dates and payroll state
- Role-change UX explains that memberships persist and access follows the new role
- Dashboard cache expiry confirmed for role/status/promote mutations
- Last-active-SUPER_ADMIN demotion/deactivation is now protected by serializable
  transactions with conflict retry, closing the concurrent write-skew window
- No migration and no new API route

---

### Dashboard & Insights M1–M4
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/dashboard-implementation-plan.md`

- Role → widget registry with domain permission cross-checks
- RSC-first composition over existing operations, finance, payroll and
  recruitment services
- Payroll overview: latest period/run, active employees, gross/net and paid
  state
- FIELD_INSPECTOR remains assigned-project scoped; HR recruitment remains
  hidden under the existing ACL
- M2 adds ACL-scoped ticket counters for SUPER_ADMIN / CRM_SUPPORT_AGENT
  and organization totals for SUPER_ADMIN / HR_MANAGER
- Ticket “overdue” is explicitly a seven-day, non-closed age proxy because the
  schema has no SLA or due-date field
- M3 adds 45s `unstable_cache` composition (user-keyed; inspector bypass),
  chart-ready DTOs (no library/render), and `GET /api/dashboard/summary`
- M4 adds an accessible loading state, screen-reader empty state, semantic
  sections/cards/access summary, visible keyboard focus, responsive card
  consistency, and final Persian copy
- ADR-025 records composition, cache isolation, API, and chart DTO boundaries
- No migrations, no chart library, no realtime

---

### CRM Admin M1–M4 — Organizations
**STATUS: COMPLETE · CODE WRITTEN: YES**  
**Plan:** `docs/crm-admin-implementation-plan.md`

| Milestone | Scope | Status |
|-----------|--------|--------|
| M1 | Company/project services, organizations APIs, soft-deactivate rules | ✅ DONE |
| M2 | Admin UI hub + company/project pages + sidebar | ✅ DONE |
| M3 | Project assignment services, APIs and project-detail UI | ✅ DONE |
| M4 | Department operator services/APIs/UI + docs/ADR closeout | ✅ DONE |

UI: `/admin/organizations/**`  
Roles: SUPER_ADMIN, HR_MANAGER.
Migration: `20260717181000_crm_admin_department_active`.

---

### Daily Operations P1–P5
COMPLETE — P5 adds a Jalali month/list calendar, unscheduled mission panel,
permission-scoped operational reports, and three streaming CSV exports.

| Milestone | Scope | Status |
|-----------|-------|--------|
| M1 | Calendar services, range/project/inspector/status filters, ACL | ✅ DONE |
| M2 | Month/list UI, filters, unscheduled panel, detail drawer | ✅ DONE |
| M3 | Mission/visit summaries, overdue, project and inspector breakdowns | ✅ DONE |
| M4 | Summary/overdue/workload UTF-8 BOM CSV + docs | ✅ DONE |

No schema migration was required. Plan:
`docs/operations-p5-implementation-plan.md`.

---

### Payroll P1–P5
COMPLETE (see prior sections / ADR-022)

---

## ✅ Payroll P5 — Employee Self-Service & Reporting

**STATUS: COMPLETE · CODE WRITTEN: YES**
**Plan:** `docs/payroll-p5-implementation-plan.md`

| Milestone | Scope | Status |
|-----------|--------|--------|
| M1 | Schema: `PAYROLL_PAYSLIP_READY`, `PayslipArtifact`, `PayrollAccessEvent`; constants; Zod; catalog stub | ✅ DONE |
| M2 | Employee services, read APIs/actions, PAID-only portal, view audit | ✅ DONE |
| M3 | PDF generation + private cache + download route + `PAYSLIP_DOWNLOADED` | ✅ DONE |
| M4 | Employee `PAYROLL_PAYSLIP_READY` notify on pay; void cleans cached artifacts | ✅ DONE |
| M5 | Admin summary/history/advance reports, three CSV exports, docs closeout | ✅ DONE |

Migration: `20260717160000_payroll_p5_foundation`

---

## Recommended Next Step

**Search & Global Audit M3** — emit `USER_ADMIN`, `CRM_ADMIN`, and notification-
admin `AuditEvent` rows; staff `/profile/activity`. Explicit kickoff required;
do not start export/retention (M4) under M3 scope.
