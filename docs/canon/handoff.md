# Kadoos Portal — AI / Developer Handoff

> Companion docs: `project-spec.md`, `progress.md`, `implementation-plan.md`,
> ADR-022/023/024/025/037/038/046, `payroll-p5-implementation-plan.md`,
> `operations-p5-implementation-plan.md`, `crm-admin-implementation-plan.md`,
> `user-admin-implementation-plan.md`, `finance-p2-implementation-plan.md`,
> `search-audit-implementation-plan.md`,
> `notifications-n4b-implementation-plan.md`,
> `global-search-implementation-plan.md`,
> `messenger-implementation-plan.md`,
> `docs/tasks-implementation-plan.md`,
> `docs/team-tasks-implementation-plan.md`, ADR-047.

**Last updated:** 2026-08-22  
**Codebase root:** `kadoos-portal/` (repository root)

---

## Current status

| Area | Status |
|------|--------|
| Notifications N1–N4 | COMPLETE |
| **Notifications N4b** | **COMPLETE (M1–M4)** |
| **Payroll P1–P5** | **COMPLETE** |
| **Daily Operations P1–P5** | **COMPLETE** |
| **CRM Admin M1–M4** | **COMPLETE** |
| **Dashboard & Insights M1–M4** | **COMPLETE** |
| **User Administration M1–M3** | **COMPLETE** (M4 audit folded into Search M3) |
| **Finance Phase 2 M1–M4** | **COMPLETE** |
| **Search & Global Audit M0–M4** | **COMPLETE** |
| **Global Search & Discovery** | **M0–M2 COMPLETE** (M3 optional; M4 docs pending) |
| **Configurable RBAC (ADR-037)** | **COMPLETE (M0–M4)** — verify `scripts/verify-rbac-m2.ts`…`m4.ts` |
| **Messenger M1–M6** | **COMPLETE** — ADR-038; `docs/features/messenger/messenger-implementation-plan.md` |
| **Personal Tasks M1–M8** | **COMPLETE** — ADR-046; `docs/tasks-implementation-plan.md` |
| **Team Tasks Stage 1–4** | **COMPLETE** — ADR-047; `docs/team-tasks-implementation-plan.md` |
| **Profile + Avatar + Password Login** | **M0–M6 COMPLETE** — ADR-039/040; `docs/features/profile/`, `docs/features/password-login/` |
| **Website floating ticketing widget** | **M0–M5 COMPLETE** — ADR-041; `docs/features/website-ticketing-widget/` (marketing shell only) |
| **Docs layout** | **`docs/canon|architecture|features|ops`** — see `docs/README.md` |
| **Production readiness** | **Release audit 2026-07-18** — score **95/100**; `tsc` / eslint / build pass; **v1.0.0** |
| **Performance sprints 1–4** | **COMPLETE** (infra → auth → business → client) |

Profile self-service (`/profile`), private circular avatars in messenger, and
secondary password login (per-user SUPER_ADMIN entitlement) are shipped.
Marketing pages mount an OTP-gated floating support widget (ADR-041) that
creates session-owned `SUPPORT` tickets — portal chrome unchanged.
OTP remains the default auth path. Deferred: Global Search M3 (FTS), Future
Phase 2 vision; optional RBAC follow-ups.

---

## Personal Tasks M1–M8 — COMPLETE

```
lib/services/tasks/                 # create/list/get/update/complete/cancel/delete/reopen, notify, reminders, getMyDaySnapshot
lib/actions/tasks.ts                # UI server actions + revalidatePath("/tasks") + dashboard cache
lib/validations/tasks.ts            # Zod create/update/list
lib/api/tasks.ts                    # HTTP error mapper / requireTasksApiActor
app/api/tasks/**                    # CRUD + complete/cancel
app/api/cron/tasks/remind/route.ts  # CRON_SECRET reminder dispatch
app/(app)/tasks/page.tsx            # personal list UI
components/tasks/*                  # workspace, list, quick-add, form, priority
lib/services/dashboard/tasks.ts     # M6 thin projection
components/dashboard/tasks-overview.tsx
scripts/verify-tasks-m1-ownership.ts
scripts/verify-tasks-m2-reminders.ts
scripts/verify-tasks-m4-recurrence.ts
scripts/verify-tasks-m7.ts
scripts/verify-tasks-m8.ts
docs/tasks-implementation-plan.md
docs/tasks-m1-report.md … docs/tasks-m8-report.md
docs/tasks-m5-qa-checklist.md
docs/architecture/ADR-046-tasks-bounded-context.md
```

M1: additive `Task` + enums + `tasks.self` (all roles incl. EXTERNAL_USER) +
owner-scoped services/APIs. M2: `TASK_REMINDER` / `TASKS` category + cron
remind. M3: `/tasks` UI + More/sidebar nav. M4: DAILY spawn on complete
(UTC +1 day). M5: QA checklist + ADR-046 + canon closeout. M6: dashboard
today’s-tasks widget (composition from Tasks BC; `tasks.self` gate). M7:
WEEKLY/MONTHLY/WEEKDAYS + checklist + snooze. M8: due chips, highlight undo,
My Day strip.

**Strictly owner-scoped** — no SUPER_ADMIN cross-user view.

Verification historically: tsc / eslint / build per milestone; ownership and
recurrence smoke scripts; M5 docs-only; M6 tsc/eslint/build.

---

## Team Tasks Stage 1–4 — COMPLETE

```
lib/services/team-tasks/            # list/create/update/complete/cancel/files/comments/reminders
lib/actions/team-tasks.ts           # thin UI actions
lib/validations/team-tasks.ts
lib/api/team-tasks.ts
app/api/team-tasks/**               # staff board APIs
app/api/cron/tasks/remind/route.ts  # personal + team reminder scan
components/tasks/tasks-tabs.tsx
components/tasks/team-tasks-workspace.tsx
scripts/verify-team-tasks-m1.ts
scripts/live-verify-team-tasks.ts
docs/team-tasks-implementation-plan.md
docs/architecture/ADR-047-team-tasks-bounded-context.md
```

Staff-only board. `tasks.team.read` / `tasks.team.assign`. Dept scope =
`Department.managerId`. Does **not** write personal `Task`. Site feature
`team_tasks` gates `/api/team-tasks/**` only. After deploy: re-seed system
AppRoles + sync notification templates.

---

## Messenger M1–M6 — COMPLETE

```
lib/services/messenger/                     # rooms, messages, receipts, presence, notify
lib/services/messenger/rooms/sync-department.ts  # ensureDepartmentChatRoom + best-effort + backfill
lib/actions/messenger.ts                    # admin server actions
lib/constants/messenger.ts                  # FA labels
lib/validations/messenger.ts                # Zod
lib/api/messenger.ts                        # HTTP error mapper
app/api/messenger/**                        # rooms, messages, read, presence, inbox, unread
app/(app)/messenger/**                      # end-user inbox + thread
app/(app)/admin/messenger/**                # admin room management
components/messenger/*                      # inbox/thread/composer + admin room panels
scripts/sync-department-chat-rooms.ts       # manual ops backfill (not request-wired)
```

M1–M2: additive Prisma models (`ChatRoom`, `ChatRoomMember`, `ChatMessage`,
`ChatMessageReceipt`, `UserPresence`) + permission keys + core APIs. M3: admin
UI and member lifecycle with omnipresence protection. M4: staff inbox/thread,
polling, heartbeat, sidebar unread badge. M5: `MESSAGE_RECEIVED` (IN_APP,
`MESSENGER` category) + best-effort CRM Admin sync hooks after operator /
manager mutations. M6: QA checklist, ADR-038, docs closeout only.

CRM Admin remains frozen — messenger sync must stay post-commit, fail-open.
No WebSocket / SMS-EMAIL chat channels without a new ADR. Local
`prisma migrate dev` shadow-DB P3006 is a known infra follow-up (see plan §11).

Verification historically: `tsc --noEmit` + scoped eslint per milestone; M6
touches docs only.

---

## Notifications N4b M1–M4 — COMPLETE

```
lib/providers/sms/ippanel.ts              # Faraz/IPPanel secondary gateway
lib/providers/sms/fallback.ts             # transient-only SMS_PROVIDER_FALLBACK
lib/providers/sms/index.ts                # selection + getSmsProviderSelection()
lib/services/notifications/deliveries/*   # M1 reads + M3 operations
lib/services/notifications/dispatch/recover.ts
lib/services/notifications/dispatch/send.ts  # records result.providerName
app/api/admin/notifications/deliveries/**
app/(app)/admin/notifications/deliveries/**
components/notifications/deliveries-*
components/notifications/delivery-*
docs/features/notifications/notifications-n4b-implementation-plan.md
```

**M4:** Optional second SMS gateway behind existing `SmsProvider` interface.
`SMS_PROVIDER=ippanel|farazsms` (plus melipayamak/console). Optional
`SMS_PROVIDER_FALLBACK` composites providers without changing dispatch/OTP
call sites. Delivery detail shows non-secret env selection. No migration.

**M3:** SUPER_ADMIN retry (FAILED→PENDING), cancel (PENDING→CANCELLED;
idempotent on CANCELLED; never SENT/SENDING), and recover (shared dispatcher
stale-SENDING primitive). Mutations atomic with fail-closed `NOTIFICATIONS`
AuditEvent rows.

**M2/M1:** Observability UI + read APIs; masked destinations; private no-store.

---

## Global Search & Discovery M0–M2 — M2 COMPLETE

```
lib/services/search/dto.ts
lib/services/search/permissions.ts
lib/services/search/registry.ts
lib/services/search/service.ts
lib/services/search/exact-resolvers.ts      # exact priority over ACL-filtered hits
lib/services/search/adapters/{users,companies,projects,tickets,recruitment,
  missions,site-visits,payroll,finance,audit}.ts
app/api/search/route.ts                   # GET federated search (private no-store)
app/(app)/search/{page,loading}.tsx       # RSC results page + route skeleton
components/search/*                       # palette, dialog, grouped results, paging
components/layout/app-header.tsx          # global Ctrl/Cmd+K entry
lib/services/tickets/tickets.ts           # listTickets server-side q
app/api/tickets/route.ts                  # optional q/status passthrough
app/(app)/tickets/page.tsx                # uses server q (no client filter)
docs/architecture/ADR-029-global-search-discovery.md
docs/features/global-search/global-search-implementation-plan.md
```

**M1 contract:** `{ query, total, results[] }` with
`{ id, type, title, subtitle, description, href, score }`.
Adapters run in parallel under domain ACL; audit = SUPER_ADMIN only.

**M2:** `/search` reuses the authenticated API with offset pagination and
preserved query strings. The global palette is debounced and supports
Ctrl/Cmd+K, Esc, arrows, and Enter. Exact matches use dedicated ACL-safe
lookups before federation (`TRX-*`, `PAY-*`, employee number, project code,
cuid) so they cannot miss the per-domain top-5 window. Mission/site-visit/
company business-code formats were not invented because none exist. No
migration / FTS / SearchDocument / cache / history / fuzzy ranking.

---

## Search & Global Audit M0–M4 — COMPLETE

```
lib/services/audit/events.ts              # appendAuditEvent (actor snapshot + searchText)
lib/services/audit/gap.ts                 # fail-closed gap-domain helper (M3)
lib/services/audit/activity.ts            # staff actor-only profile activity
lib/services/audit/range.ts               # shared interactive date windows
lib/services/audit/export.ts              # SUPER_ADMIN CSV export (M4)
lib/services/audit/retention.ts           # dry-run/execute AuditEvent purge (M4)
lib/services/audit/csv.ts                 # BOM streaming helpers
lib/services/audit/feed.ts                # prefer AuditEvent; federated fallback
lib/services/audit/{dto,queries,permissions}.ts
app/api/admin/audit/route.ts              # private no-store GET feed
app/api/admin/audit/export/route.ts       # private no-store CSV export
app/api/profile/activity/route.ts         # actor-only staff activity API
app/(app)/admin/audit/page.tsx            # ledger / federated + export link
app/(app)/profile/activity/page.tsx       # self activity UI (plain links)
components/audit/*
components/profile/*
scripts/audit-retention.ts                # ops retention runbook entrypoint
prisma/migrations/20260717210000_audit_event_ledger/
docs/architecture/ADR-028-search-audit-ledger.md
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

**M3 gap-domain writers** (same transaction as mutation, fail-closed):

- `USER_ADMIN`: create / update / role / activate / deactivate / promote
- `CRM_ADMIN`: company/project CRUD-deactivate, assignments, operators
- `NOTIFICATIONS`: template upsert/patch (+ enable/disable) and manual
  dispatch trigger (`DISPATCH_TRIGGERED` before batch)

**Profile activity:** `/profile/activity` + `GET /api/profile/activity` for
active staff; always filters `actorId = current user`; default 90 days; max
366 days; module + pagination filters; `EXTERNAL_USER` forbidden; plain
(non-admin) table links.

**M4 export:** `GET /api/admin/audit/export` — SUPER_ADMIN; UTF-8 BOM stream;
filters module/actorId/from/to/sensitivity; max 90 days and 10_000 rows;
no raw metadata.

**M4 retention:** `runAuditRetention` + `scripts/audit-retention.ts` —
configurable months (`AUDIT_RETENTION_MONTHS`, default 36), dry-run by
default, `--execute` deletes only expired `AuditEvent` rows; no cron; never
touches domain `*Event` tables.

**Feed strategy:** prefer `AuditEvent` when the table has any rows; fall back
to the M1 federated seven-table merge only if the ledger is empty or
`AUDIT_FEED_FEDERATED=1`. Pre-M2 history is not backfilled (`completeHistory:
false`). Domain timelines are unchanged.

**Deferred follow-ons (not v1):** `SYSTEM` writers; detail page; free-text
entity search; manager-scoped feeds; historical backfill; soft `archivedAt`
column (M4 uses explicit hard-delete ops entrypoint instead).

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
debt: export queries load rows in memory before the response stream consumes
them; pending checks inherit the report `createdAt` range; ledger-list export
shortcuts are optional. CSV BOM/escape helpers are shared via
`lib/utils/csv-stream.ts` (production readiness pass, 2026-07-18).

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
User lifecycle audit shipped via Search M3 `USER_ADMIN` `AuditEvent` emissions
(no standalone `UserEvent`).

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
the general-department scope. Ticket overdue KPIs use **dueAt-based breach /
at-risk** predicates (ADR-044); tickets with null `dueAt` are un-SLA'd and
excluded. The former seven-day age proxy is retired. Organization cards use
direct count/group queries after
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
`docs/architecture/ADR-025-dashboard-composition-and-caching.md`.
Dashboard M1–M4 requires no migration and is complete.

---

## Recommended next modules

1. **Global Search M3 is optional** — measure federation p95 first; indexing
   requires ADR amendment + kickoff
2. Optional: chart rendering / public marketing / delivery CSV follow-on
3. Audit follow-ons only with ADR amendment
4. On deploy: set production `AUTH_SECRET` / `CRON_SECRET` / SMS / SMTP;
   rotate secrets if session cookies were ever exposed outside the host

---

## Rules

1. Follow ADR-022/023/024/025/027/028/029/037/038/046 and the payroll/operations P5 plans.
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
    lifecycle audit is Search M3 `USER_ADMIN` emissions.
11. Finance Phase 2 M1–M4 is complete. Preserve shared HTML/CSV filter semantics,
    finance-role export ACL, private no-store responses, and the no-migration
    boundary recorded in ADR-027.
12. Search & Global Audit M0–M4 (v1) is complete under accepted ADR-028. Prefer
    `AuditEvent` for the SUPER_ADMIN feed, CSV export, and staff profile
    activity; keep dual-writes / gap-domain writes atomic and fail-closed.
    Retention deletes only via explicit ops entrypoint (dry-run default); never
    cascade to domain `*Event` tables. Temporary federated fallback: empty
    ledger or `AUDIT_FEED_FEDERATED=1`.
13. Global Search M0–M2 is complete under accepted ADR-029. Federated adapters
    own ACL; `AuditEvent` is activity-only (SUPER_ADMIN), never the entity
    index. Exact priority must remain downstream of ACL-filtered adapters.
    Do not start M3 `SearchDocument`/FTS without measured need, ADR amendment,
    and an explicit kickoff.
14. Notifications N1–N4 and N4b are complete. Delivery observability/ops are
    SUPER_ADMIN-only; destinations stay masked. SMS gateways are selected only
    via `lib/providers/sms` (`SMS_PROVIDER`, optional `SMS_PROVIDER_FALLBACK`);
    do not hardcode gateway names in dispatch. Melipayamak remains supported;
    IPPanel/Faraz is optional. Do not change N1–N4 claim/send semantics.
15. Messenger M1–M6 is complete (ADR-038). CRM Admin sync hooks must remain
    best-effort / non-blocking — never fail org mutations on messenger sync
    errors. Do not add SMS/EMAIL channels for chat or WebSocket/SSE transport
    without a new ADR. EXTERNAL_USER stays out of messenger.
16. Personal Tasks M1–M8 is complete (ADR-046). The module is strictly
    owner-scoped — never add cross-user visibility (including SUPER_ADMIN
    oversight) without a new ADR superseding ADR-046. Do not add SMS task
    reminders or assignment/delegation under this context. The dashboard
    today’s-tasks widget stays a thin composition projection gated on
    `tasks.self` (not a domain `dashboard.*` key).
