# Kadoos Portal — AI / Developer Handoff

> Companion docs: `project-spec.md`, `progress.md`, `implementation-plan.md`,
> ADR-022/023/024/025, `payroll-p5-implementation-plan.md`,
> `operations-p5-implementation-plan.md`, `crm-admin-implementation-plan.md`,
> `user-admin-implementation-plan.md`, `finance-p2-implementation-plan.md`,
> `search-audit-implementation-plan.md`.

**Last updated:** 2026-07-17  
**Codebase root:** `/Users/Alllishtein/Desktop/project/kadoos-portal`

---

## Current status

| Area | Status |
|------|--------|
| Notifications N1–N4 | COMPLETE |
| **Payroll P1–P5** | **COMPLETE** |
| **Daily Operations P1–P5** | **COMPLETE** |
| **CRM Admin M1–M4** | **COMPLETE** |
| **Dashboard & Insights M1–M4** | **COMPLETE** |
| **User Administration M1–M3** | **COMPLETE** (M4 audit folded into Search M3) |
| **Finance Phase 2 M1–M4** | **COMPLETE** |
| **Search & Global Audit M0–M2** | **COMPLETE** |

---

## Search & Global Audit M0–M2 — COMPLETE

```
lib/services/audit/events.ts              # appendAuditEvent (actor snapshot + searchText)
lib/services/audit/feed.ts                # prefer AuditEvent; federated fallback
lib/services/audit/{dto,queries,permissions}.ts
app/api/admin/audit/route.ts              # private no-store GET feed
app/(app)/admin/audit/page.tsx            # ledger / federated messaging
components/audit/*
prisma/migrations/20260717210000_audit_event_ledger/
docs/architecture-decisions/ADR-028-search-audit-ledger.md
```

ADR-028 Hybrid: domain `*Event` rows remain entity-timeline truth;
`AuditEvent` is the durable global ledger.

**M2 dual-write** (same transaction, fail-closed) is wired into:

- `tickets/events.repository` (`createTicketEvent`)
- `recruitment/review/events` (`appendRecruitmentEvent`)
- `financial/events` (`appendTransactionEvent`)
- `operations/missions/events` (`appendMissionEvent`)
- `operations/site-visits/events` (`appendSiteVisitEvent`)
- `payroll/runs/events` (`appendPayrollRunEvent` — all run writers)
- `payroll/employee/access` (`recordPayslipViewed` / `Downloaded`)

**Feed strategy:** prefer `AuditEvent` when the table has any rows; fall back
to the M1 federated seven-table merge only if the ledger is empty or
`AUDIT_FEED_FEDERATED=1`. Pre-M2 history is not backfilled (`completeHistory:
false`). Domain timelines are unchanged.

**Deferred (M3+):** `USER_ADMIN`, `CRM_ADMIN`, `NOTIFICATIONS`, `SYSTEM`
writers; profile activity; CSV export; detail page; free-text search UI.

---

## Finance Phase 2 M1–M4 — COMPLETE

```
lib/services/financial/reports/filters.ts  # shared parse + where + range defaults
lib/services/financial/reports/aggregate.ts# shared HTML/CSV month aggregates
lib/services/financial/reports/csv.ts      # BOM + injection-safe streaming CSV
lib/services/financial/reports/export.ts   # transactions + summary exports
lib/services/financial/reports/bundle.ts   # getFinanceReports (filter-aware)
components/financial/report-filters.tsx    # HTML report filter form
components/financial/export-links.tsx      # filter-preserving CSV download links
app/api/admin/financial/reports/**         # filtered JSON + streaming CSV routes
app/(app)/admin/financial-reports/page.tsx # filters + export links
```

M1–M2 ship streaming CSV and a shared filter/aggregate pipeline. M3 adds
Persian export links on the reports page that append the active query string
to the existing export routes. Finance roles (including ACCOUNTANT) can open
reports and export; dashboard finance trends remain manager-gated.

M4 closes the module in docs and ADR-027. No migration was required. Remaining
debt: CSV helpers are duplicated across finance/payroll/operations; export
queries load rows in memory before the response stream consumes them; pending
checks inherit the report `createdAt` range; ledger-list export shortcuts are
optional.

---

## User Administration M1–M3 — COMPLETE

```
lib/services/user-admin/*                  # SUPER_ADMIN user lifecycle services
lib/validations/users.ts                   # Zod list/create/update/role/promote
lib/api/users.ts                           # actor gate + error mapper
lib/actions/users.ts                       # server actions for admin UI
lib/auth/active-user.ts                    # live DB role/isActive loader
app/api/admin/users/**                     # REST list/create/detail/lifecycle
app/(app)/admin/users/**                   # list + detail pages
components/users/*                         # table/filters/form/header/dialogs
auth.ts                                    # JWT callback refreshes from DB
lib/auth/session.ts                        # getCurrentUser re-checks isActive
middleware.ts                              # no /login bounce on edge JWT alone
components/layout/app-sidebar.tsx          # G-01 enabled for SUPER_ADMIN
```

M1 ships SUPER_ADMIN-only user list/create/update, activate/deactivate,
change-role, and EXTERNAL→staff promote APIs. Soft `isActive` only; no
migration. Session freshness reloads `role`/`isActive` from PostgreSQL on every
Node `auth()` / `getCurrentUser()` so privilege changes apply immediately.
Self-deactivate, self-demote from SUPER_ADMIN, and last-active-SUPER_ADMIN
guards return CONFLICT.

M2 ships `/admin/users` list (filters, pagination, `?create=1`) and detail
(profile edit, role/promote dialogs, activate/deactivate, read-only membership
counters). Sidebar `G-01` is SUPER_ADMIN-only.

M3 expands the detail response/UI to named department-operator memberships and
project assignments with status, dates, company context, and direct CRM Admin
links. Employee capability shows payroll state and employment dates. Role-change
warnings explain that memberships persist. User actions already expire the
dashboard cache, and final-active-SUPER_ADMIN demotion/deactivation now runs in
serializable transactions with conflict retry. No migration or new route.
No UserEvent audit yet (M4).

---

## Payroll P5 — COMPLETE

```
lib/services/payroll/employee/*            # owner-only PAID self-service
lib/services/payroll/pdf/*                 # PDF generation/cache/download/cleanup
lib/services/payroll/notify-payslip.ts     # PAYROLL_PAYSLIP_READY
lib/services/payroll/reports/*             # summary/history/advance/CSV
app/(app)/admin/payroll/reports/*          # admin report pages
app/api/admin/payroll/reports/*            # read + export APIs
```

P5 ships employee PAID-only payslips, cached private PDFs, view/download audit,
employee notification, paid-void cleanup, admin summary/history/advance
reports, and three UTF-8 BOM CSV exports.

---

## Daily Operations P5 — COMPLETE

```
lib/services/operations/calendar/*         # feed DTOs, queries and ACL scope
lib/services/operations/reports/*          # summary, overdue, breakdown, CSV
app/(app)/admin/operations/*               # calendar and report pages
app/api/admin/operations/*                 # read and streaming export APIs
components/operations/calendar/*           # month/list/drawer/unscheduled UI
components/operations/reports/*            # filters and export links
```

P5 ships a read-only Jalali operations calendar, project/inspector/status
filters, unscheduled missions, mission/site-visit aggregates, overdue and
workload reporting, and three Excel-compatible CSV exports. FIELD_INSPECTOR
reads stay project-scoped; exports remain SUPER_ADMIN/OPERATIONS_MANAGER only.
No migration was required.

---

## CRM Admin M1–M4 — COMPLETE

```
lib/services/crm-admin/companies/*         # list/get/create/update/deactivate
lib/services/crm-admin/projects/*          # list/get/create/update/deactivate
lib/services/crm-admin/assignments/*       # list by project/employee, assign/unassign
lib/services/crm-admin/operators/*         # department/operator reads and add/remove
lib/actions/organizations.ts               # server actions for UI
components/organizations/*                 # tables, filters, forms, headers
app/(app)/admin/organizations/**           # hub + companies/projects/departments
app/api/admin/organizations/**             # organization REST APIs
```

M2 ships organizations admin UI: hub, company/project list+detail, create/edit,
deactivate confirmations with CONFLICT messages, sidebar entries for
SUPER_ADMIN/HR_MANAGER. M3 adds project assignment services/APIs and a
project-detail member panel. Assignments accept active employee-profile users;
duplicate adds and removal during that employee's IN_PROGRESS visit return
CONFLICT. `ProjectAssignment.userId` is the route/UI assignment identifier
because the model has a composite key. Operations ACL code is unchanged.

M4 adds department/operator administration while leaving ticket assignment,
round-robin, and visibility code unchanged. Active non-external users can be
operators. Duplicate membership is a CONFLICT, and serializable removal
prevents concurrent requests from deleting the final operator. Department
`isActive` was added by migration
`20260717181000_crm_admin_department_active` solely to enforce the M4 active
department invariant. ADR-024 records the completed boundary.

Verification: `tsc --noEmit` and CRM-Admin-scoped eslint pass. Repository-wide
eslint still has pre-existing errors in layout header comments, notification
effects/comments, recruitment wizard ref usage, and `SectionHeader`; these were
not changed under M4-only scope.

---

## Dashboard & Insights M1–M4 — COMPLETE

```
lib/services/dashboard/permissions.ts      # delegates domain widget gates
lib/services/dashboard/widgets.ts          # role → widget registry
lib/services/dashboard/overview.ts         # concurrent composition + short TTL cache
lib/services/dashboard/cache.ts            # TTL/tag helpers; inspector bypass
lib/services/dashboard/charts.ts           # chart-ready DTOs (no render)
lib/services/dashboard/payroll.ts          # existing-service payroll projection
lib/services/dashboard/tickets.ts          # ACL-scoped ticket counts
lib/services/dashboard/organizations.ts    # CRM-admin organization counts
lib/api/dashboard.ts                       # summary API auth/error mapper
app/api/dashboard/summary/route.ts         # GET role-aware JSON summary
components/dashboard/*                     # section/card/domain overview UI
app/(app)/dashboard/page.tsx                # registry-driven RSC dashboard
app/(app)/dashboard/loading.tsx             # accessible route loading state
```

M1 preserves existing operations, finance and recruitment counters and adds
payroll overview for SUPER_ADMIN, HR_MANAGER, FINANCE_MANAGER and ACCOUNTANT.
FIELD_INSPECTOR receives only the existing assigned-project visit counter.
HR_MANAGER does not receive recruitment data because the existing review ACL
does not allow it.

M2 adds ticket cards for SUPER_ADMIN and CRM_SUPPORT_AGENT. Every count is
intersected with `ticketWhereForRole`; CRM agent counts therefore remain in
the general-department scope. Because `Ticket` has no due date or SLA, the M2
“overdue” KPI is an explicit proxy: non-closed tickets created more than seven
days ago. Organization cards use direct count/group queries after
`assertCrmAdminAccess`, so only SUPER_ADMIN and HR_MANAGER receive company,
project, and distinct assigned-employee totals.

M3 adds a 45-second `unstable_cache` composition layer keyed by
`role + userId + Jalali month` (FIELD_INSPECTOR always bypasses). Chart-ready
DTOs expose payroll/finance/ticket/operations series without a chart library
or UI rendering. Finance trend series require finance **report** ACL, so
ACCOUNTANT never receives them. `GET /api/dashboard/summary` reuses
`getDashboardSummary` / `getDashboardOverview` with no duplicated queries.
Mutations that already touched `/dashboard` now also expire the `dashboard`
cache tag.

M4 keeps the same widgets and data contracts. It adds semantic section/card
headings, an access-summary definition list, screen-reader-friendly empty and
loading states, reduced-motion-safe skeletons, visible keyboard focus, more
consistent responsive card grids, and Persian section descriptions. ADR-025
is finalized in
`docs/architecture-decisions/ADR-025-dashboard-composition-and-caching.md`.
Dashboard M1–M4 requires no migration and is complete.

---

## Recommended next modules

1. **Search & Global Audit M3** — `USER_ADMIN` / `CRM_ADMIN` /
   notification-admin emissions and staff `/profile/activity`
2. Search M4 — CSV export + retention/archive controls
3. N4b / chart rendering / public marketing (ops-pain prioritized)

---

## Rules

1. Follow ADR-022/023/024/025/027/028 and the payroll/operations P5 plans.
2. Additive migrations only.
3. Option A notifications.
4. Commit only when asked.
5. Payroll is complete; new payroll scope requires a new approved phase/ADR.
6. Daily Operations is complete; do not add dashboard, finance, CRM, calendar
   sync, or background-job scope under P5.
7. CRM Admin is complete; organization administration remains SUPER_ADMIN +
   HR_MANAGER only. New CRM Admin scope requires explicit approval.
8. Dashboard remains a composition layer over domain-owned services. Cache keys
   must never share inspector-scoped payloads across users; summary API must
   not broaden domain ACL.
9. Dashboard is complete; chart rendering, new widgets, or cache policy changes
   require explicit follow-on scope.
10. User Admin M1–M3 are complete; keep mutations SUPER_ADMIN-only. Do not skip
    session freshness when touching auth. No standalone `UserEvent` or ADR-026;
    lifecycle audit is folded into Search M3 `USER_ADMIN` emissions.
11. Finance Phase 2 M1–M4 is complete. Preserve shared HTML/CSV filter semantics,
    finance-role export ACL, private no-store responses, and the no-migration
    boundary recorded in ADR-027.
12. Search & Global Audit M0–M2 are complete under accepted ADR-028. Prefer
    `AuditEvent` for the SUPER_ADMIN feed; keep dual-writes atomic with domain
    events. Do not add User/CRM/notification emissions, profile activity,
    exports, or detail pages until their approved milestone. Temporary
    federated fallback: empty ledger or `AUDIT_FEED_FEDERATED=1`.
