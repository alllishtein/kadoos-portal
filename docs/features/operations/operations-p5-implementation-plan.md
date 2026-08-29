# Daily Operations P5 — Ops Calendar & Operational Reporting

> **Status:** COMPLETE · CODE WRITTEN: YES · **Portal ops 2026-08-29:** visit multi-discipline + visits list counters · **Visit media (2026-08-29):** report FILES allowlist mp4/webm + 100MB; UI uses `PrivateMediaGallery` with inline image/video preview · live verify `scripts/live-verify-project-visit-media.ts` OK  
> **Date:** 2026-07-17 (ops delta 2026-08-29)  
> **Authority:** Full project audit (2026-07-17), `docs/canon/project-spec.md` §3 future “Ops calendar”, prioritization preference (Daily Ops → Dashboard → Notifications → Finance → HR)  
> **Depends on:** Daily Operations Phases 1–4 COMPLETE (missions, site visits, transitions SSoT, pagination, MIME allowlist, `completedAt`, N3 notifies)  
> **Do not:** ticket/finance FKs on missions (ADR-011 Option A isolation), reopen terminal statuses, CRM company/project admin UI (separate track), cross-module analytics charts (Dashboard track), N4b delivery dashboard

---

## 1. Current state audit

Read-only audit of docs + `prisma/schema.prisma` + `app/**` + `components/**` + `lib/services/**` (2026-07-17), after Payroll P1–P5 closeout.

### 1.1 Platform module status (audit verdict)

| Module | Classification | Notes |
|--------|----------------|-------|
| Authentication (OTP + Auth.js) | **COMPLETE** | Login, session, middleware auth-gate; no password-primary staff login |
| CRM / Organizations | **COMPLETE** | CRM Admin M1–M4: companies, projects, assignments, department operators |
| Recruitment | **COMPLETE** | Public draft/OTP/files/submit; admin list/pipeline/detail; notes/interviews/handoff |
| CRM / Ticketing | **COMPLETE** | Create/list/detail, replies, status, reassign, round-robin, `TicketEvent` |
| Daily Operations | **COMPLETE** | Missions + site visits, calendar, reports, CSV |
| Finance Phase 1 | **COMPLETE** | Manual ledger, void, notes/files, HTML reports; **no CSV/Excel export** |
| Payroll P1–P5 | **COMPLETE** | Foundation → engine → approval → ledger bridge → self-service/PDF/CSV |
| Notifications N1–N4 | **COMPLETE** | Platform + domain emits + async SMS/EMAIL dispatch; **N4b deferred** |
| Dashboard / Analytics | **COMPLETE** (M1–M4) | Role composition, KPIs, chart DTOs, summary API; chart rendering optional |
| File management | **COMPLETE** (embedded) | Private storage + authenticated downloads per domain; no file browser |
| Reporting | **PARTIAL** | Payroll + ops CSV ✅; finance HTML-only; no global exports hub |
| User admin (`/admin/users`) | **NOT STARTED** | Sidebar stub `enabled: false` (“به‌زودی”) |
| Public marketing | **NOT STARTED** | Spec future only |
| Search / audit / observability | **NOT STARTED** | Listed planned in `progress.md` |

### 1.2 Daily Operations — existing schema

| Model / enum | Purpose |
|--------------|---------|
| `FieldMission` | Agency missions; optional `companyId` / `companyLabel`; `scheduledAt`, `departedAt`, `returnedAt`, `completedAt` |
| `MissionParticipant` | LEAD / COMPANION; unique per mission+user |
| `MissionComment` | Editable comments |
| `MissionEvent` | Timeline / light audit |
| `SiteVisit` | Project-scoped; discipline; `scheduledAt` / `visitedAt` |
| `SiteVisitParticipant` | Visit assignees |
| `SiteVisitReport` + `SiteVisitAttachment` | Required for REPORTED; private files |
| `SiteVisitEvent` | Timeline |
| `FieldMissionStatus` | DRAFT → SCHEDULED → IN_PROGRESS → COMPLETED; CANCELLED terminal |
| `SiteVisitStatus` | SCHEDULED → IN_PROGRESS → REPORTED → CLOSED; CANCELLED terminal |

Indexes already support calendar/range queries: `[status, scheduledAt]`, `[completedAt]`, `[projectId, createdAt]`.

### 1.3 Existing services / pages / APIs

**Services (`lib/services/operations/`)**

| Area | Files | Capability |
|------|-------|------------|
| Permissions | `permissions.ts` | Missions: SUPER_ADMIN + OPERATIONS_MANAGER; Visits: + FIELD_INSPECTOR (assigned projects) |
| Transitions | `transitions.ts` | SSoT mission + visit status graphs |
| Counters | `counters.ts` | Active / my / completed-this-month / overdue missions; upcoming visits |
| Missions | `missions/*` | CRUD-ish, status, participants, comments, queries with date filters + pagination |
| Site visits | `site-visits/*` | CRUD-ish, status, participants, report/files, scoped queries |
| Notify | `notify.ts` | MISSION_STATUS_CHANGED, MISSION_COMMENT_ADDED, SITE_VISIT_* (N3) |

**Pages**

- `/admin/missions`, `/new`, `/[id]`
- `/admin/site-visits`, `/new`, `/[id]`
- Dashboard embeds `OperationsCountersStrip` for ops roles

**APIs**

- `app/api/admin/missions/**`
- `app/api/admin/site-visits/**` (incl. report + files)

**Actions**

- `lib/actions/missions.ts`, `lib/actions/site-visits.ts`

**Components**

- Filters, tables, forms, panels, counters, list pagination — **no calendar component**

### 1.4 Explicit gaps (Daily Ops)

| Gap | Severity | Spec reference |
|-----|----------|----------------|
| Ops calendar (month/week views for missions + visits) | **High** | `project-spec.md` future “Ops calendar” |
| Dedicated ops reports (completion rates, overdue, by agency/project/discipline) | **High** | Daily field management need; counters only today |
| CSV export of mission/visit registers | Medium | Align with payroll export pattern; finance still HTML-only |
| Inspector “my week” calendar surface | Medium | FIELD_INSPECTOR has list only |
| Ticket/finance soft links from missions | Low / deferred | ADR-011 Option A — out of P5 |
| Mission ↔ visit coupling | Low / deferred | Not in schema; keep isolated |

### 1.5 Cross-module unfinished features (context, not P5 scope)

| Item | Module |
|------|--------|
| `/admin/users` role management | Identity |
| CRM admin (companies, departments, projects, operators, assignments) | CRM |
| Finance CSV/Excel exports | Finance |
| Notifications N4b delivery dashboard + extra SMS gateways | Notifications |
| Cross-module Insights charts | Dashboard |
| Ticket counters on dashboard; payroll strip on dashboard | Dashboard |
| Global search / audit log / observability | Platform |
| `PUSH` channel | Notifications |
| Advance balance mutation on payroll generate | Payroll debt (accepted) |

### 1.6 Technical debt relevant to P5

| # | Debt | Impact |
|---|------|--------|
| D1 | CRM entities seed-only; no project/company admin UI | Calendar filters depend on existing `Company`/`Project` rows; creating projects still requires seed/DB |
| D2 | Dashboard module badges are static (“فعال”) | Cosmetics only; ignore in P5 |
| D3 | Counters use Gregorian month bounds (`startOfMonth`) | Calendar/reports should prefer Jalali month keys for fa-IR UX (match payroll period pattern) |
| D4 | Unscheduled items (`scheduledAt: null`) appear in date filters via `createdAt` fallback | Calendar must define placement rules for null schedules |
| D5 | No shared Jalali calendar UI primitive | P5 introduces first calendar surface — keep lightweight |
| D6 | No ops export pipeline | Reuse payroll UTF-8 BOM CSV pattern (`lib/services/payroll/reports/export.ts` style) |

### 1.7 Architectural gaps

- Soft module coupling preserved (good) — do **not** add ticket/expense FKs in P5.
- No analytics service layer — P5 ops reports stay under `lib/services/operations/reports/` (domain-owned), not a premature Insights bus.
- `Actor` type lives under CRM visibility file — reuse as today; no CRM rewrite.

### 1.8 Missing workflows / admin pages / APIs / notifications / reports

| Kind | Missing for Daily Ops P5 |
|------|--------------------------|
| Workflows | Calendar planning view; mark-overdue triage from calendar; report drill-down |
| Admin pages | `/admin/operations/calendar`, `/admin/operations/reports` (+ optional export links) |
| APIs | Calendar range query; report aggregations; CSV export routes |
| Notifications | **None required** for P5 (N3 already covers status/comment/report); optional later: overdue digests |
| Reports | Mission summary, visit summary, overdue register, CSV registers |

### 1.9 Delivery status

**SHIPPED** — calendar and reports use existing indexed rows. No migration was
required.

---

## 2. Recommended next module

**Daily Operations P5 — Ops Calendar & Operational Reporting**

### 2.1 Why now

1. **Prioritization preference #1** — Daily Operations ahead of Dashboard, Notifications, Finance, HR.
2. **Core ops is shipped** — the remaining gap is the planning/oversight surface managers use every day (calendar), not more CRUD.
3. **High operational leverage** — overdue missions and upcoming visits already exist as counters; calendar + reports turn counters into actionable schedules.
4. **Unblocks Dashboard later** — Insights can consume ops report services without reinventing aggregations.
5. **Low coupling risk** — stays inside Option A isolation; no payroll/finance schema churn after P5 payroll closeout.
6. **CRM admin and User admin are larger** and lower on the preference list; defer them.

### 2.2 Alternatives considered (and deferred)

| Alternative | Why not now |
|-------------|-------------|
| Dashboard & Analytics (Insights) | Preference #2; depends on richer per-domain reports; counters already exist |
| Notifications N4b | Optional; delivery already works via cron/manual dispatch |
| Finance CSV exports | Preference #4; Phase 1 reports exist as HTML |
| CRM admin / User admin / HR | Preference #5; important but not daily field ops |
| Mission→ticket/expense links | Spec Phase 2 / ADR soft-coupling; premature |

---

## 3. Objectives

**Primary:** Give OPERATIONS_MANAGER / SUPER_ADMIN (and FIELD_INSPECTOR for visits) a **Jalali-aware calendar** of missions and site visits with deep links into existing detail pages.

**Secondary:** Ship **ops report pages + UTF-8 BOM CSV exports** for mission/visit registers and summary aggregations.

**Success means:**

1. Calendar month (and optional week) view loads missions + visits in a date range under existing ACL.
2. Clicking an event opens the existing detail route.
3. Unscheduled items are listed in a side panel (not invented onto a fake date).
4. Report pages show overdue, completion, and breakdowns by agency / project / discipline / status.
5. CSV exports are permissioned (same roles as reports) and never leak file bytes/paths.
6. No ticket/finance FKs, no reopen of terminal statuses, no N4b, no chart library mandate.

---

## 4. Architecture decisions (P5)

| # | Decision |
|---|----------|
| A1 | **Domain-owned reports** under `lib/services/operations/reports/` — not a global Insights module |
| A2 | **Unified calendar feed** DTO: `{ kind: "MISSION" \| "SITE_VISIT"; id; title; status; scheduledAt; href; meta }` |
| A3 | **Null `scheduledAt`** → “Unscheduled” panel only; do not coerce onto `createdAt` in calendar cells |
| A4 | **Jalali display** for month/week chrome; store/query UTC `DateTime` as today |
| A5 | **Reuse ACL** from `permissions.ts` — inspectors only see assigned-project visits; no mission calendar for FIELD_INSPECTOR |
| A6 | **Read-only calendar in v1** — create still via `/admin/missions/new` and `/admin/site-visits/new` (optional “create on day” deep-link with `?scheduledAt=` query later) |
| A7 | **CSV** UTF-8 BOM, Persian headers, ACCOUNTANT excluded (ops roles only) — mirror payroll export discipline |
| A8 | **No new notification event keys** in P5 unless overdue digest is explicitly approved later |
| A9 | **Additive migrations only** if needed; prefer zero-migration |
| A10 | **Blueprint UI** — sheet motif; avoid SaaS card calendars / purple themes (ADR-015) |

Proposed ADR stub (write full ADR only if product owner requests):  
**ADR-023 — Operations calendar feed & domain reports (no Insights bus).**

---

## 5. Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Large date-range queries (year view) | Medium | Bound API to max 62 days (month±padding) or 8 days (week); reject wider ranges |
| Double-counting / wrong overdue definition | Medium | Reuse counter definitions from `counters.ts` as SSoT helpers |
| Jalali edge months (29/30/31) | Medium | Use a single Jalali helper; unit-smoke with known dates |
| Inspector calendar data leak across projects | **High** | Always apply `listAssignedProjectIds` in calendar + report services |
| Calendar UI complexity / heavy libs | Medium | Prefer lightweight custom grid over FullCalendar unless approved |
| Scope creep into Dashboard charts | Medium | Reports = tables + counters; charts deferred to Insights |
| Unscheduled backlog ignored | Low | Explicit Unscheduled panel + count badge |
| CSV PII (mobiles on participants) | Medium | Export names + roles only; mask or omit mobiles |

---

## 6. Dependencies

| Dependency | Status |
|------------|--------|
| Daily Ops P1–P4 | ✅ COMPLETE |
| Notifications N3 ops emits | ✅ COMPLETE |
| Private file downloads for visit reports | ✅ COMPLETE (unchanged) |
| Payroll CSV pattern as export reference | ✅ COMPLETE |
| CRM project/company rows | ⚠️ Seed/data must exist; no CRM admin in P5 |
| Jalali UI helper | ⚠️ May need small shared util (new) |
| Chart library | ❌ Not required |
| Ticket/finance coupling | ❌ Out of scope |

---

## 7. Milestones

### M1 — Calendar query foundation ✅ COMPLETE

**Scope**

- `lib/services/operations/calendar/events.ts` — unified event DTO mapping
- `lib/services/operations/calendar/queries.ts` — range query for missions + visits
- `lib/services/operations/calendar/permissions.ts` — read/export scope
- Zod: `calendarRangeSchema` (`from`, `to`, optional `kinds`)
- ACL: mission feed gated by `canManageMissions`; visit feed by `canAccessSiteVisits` + project scope
- Unscheduled list helper (missions and/or visits with `scheduledAt: null`, non-terminal)
- Unit-level reuse of overdue predicate extracted from counters (optional small refactor, no behavior change)

**Exit**

- Service returns typed feed for a month range under ACL
- `tsc --noEmit` clean for new modules

### M2 — Calendar admin UI ✅ COMPLETE

**Scope**

- Page: `/admin/operations/calendar` (or `/admin/calendar` — prefer operations namespace)
- Month view (required); week view (nice-to-have if timeboxed)
- Event chips → existing detail routes
- Unscheduled side panel
- Sidebar nav item for ops roles
- Optional deep-link: `?date=YYYY-MM-DD` focus

**Exit**

- OPERATIONS_MANAGER can navigate a Jalali month and open mission/visit details
- FIELD_INSPECTOR sees **visits only** for assigned projects

### M3 — Operational reports (read) ✅ COMPLETE

**Scope**

- Services: summary by status, agency, discipline, project; overdue register; completed-in-period
- Pages: `/admin/operations/reports` hub + summary tables
- Filters: Jalali year/month or `dateFrom`/`dateTo`
- APIs: `GET /api/admin/operations/reports/summary`, `.../overdue`, etc.

**Exit**

- Managers see period summaries without spreadsheet
- Numbers reconcile with existing counters for the same window where definitions overlap

### M4 — CSV exports + polish ✅ COMPLETE

**Scope**

- UTF-8 BOM CSV: operations summary, overdue missions, inspector workload
- Export routes under `app/api/admin/operations/reports/export/*`
- Export links on report pages
- Docs closeout: update `progress.md`, `handoff.md`, `implementation-plan.md`, `project-spec.md` readiness note

**Exit**

- CSV downloads work for allowed roles; forbidden for others
- Manual smoke checklist passes

### Optional M5 (explicit approval only)

- “Create mission/visit on this day” prefilled `scheduledAt`
- Overdue digest notification (new event key)
- Inspector personal week view as default landing

---

## 8. Suggested commit plan

1. **M1 services** — calendar feed + Zod + optional overdue helper extract  
2. **M2 UI** — calendar page, components, sidebar link  
3. **M3 reports** — report services + APIs + pages  
4. **M4 exports** — CSV routes + UI links  
5. **Docs closeout** — progress/handoff/spec only (when shipping)

Do not mix Insights/Dashboard chart work into these commits.

---

## 9. Acceptance criteria

- [x] Calendar month view shows missions (ops managers) and site visits (ops + inspectors) in range
- [x] FIELD_INSPECTOR cannot see missions or other projects’ visits
- [x] Events link to `/admin/missions/[id]` or `/admin/site-visits/[id]`
- [x] Unscheduled non-terminal items appear in Unscheduled panel, not fabricated onto days
- [x] Report summaries available for a selected period (status / agency / discipline / project)
- [x] Overdue register matches service definition used by counters (same predicate)
- [x] CSV exports are UTF-8 BOM, role-gated, no storage paths or raw file contents
- [x] No schema coupling to tickets/finance
- [x] No new notification keys
- [x] `tsc --noEmit` + eslint pass on touched paths
- [x] Blueprint design preserved (ADR-015)

---

## 10. Manual smoke checklist

### Calendar

1. As OPERATIONS_MANAGER: open calendar → see missions + visits for current Jalali month.  
2. Click a mission chip → lands on mission detail; status panel still works.  
3. Click a visit chip → lands on visit detail.  
4. Navigate prev/next month → feed updates; no 500s on empty months.  
5. Create a mission with `scheduledAt` tomorrow → appears on correct day after refresh.  
6. Create a mission with null schedule → appears in Unscheduled, not on today.  
7. As FIELD_INSPECTOR: calendar shows only assigned-project visits; no missions nav/actions.  
8. As CRM_SUPPORT_AGENT: calendar route redirects/forbids.

### Reports & CSV

9. Open reports hub → summary cards/tables for current month.  
10. Filter to a prior month with known completed missions → counts move correctly.  
11. Overdue register lists SCHEDULED/IN_PROGRESS missions with `scheduledAt < now`.  
12. Export missions CSV → opens in Excel/Sheets with readable Persian headers.  
13. Export visits CSV → project names present; no file paths.  
14. As EXTERNAL_USER / ACCOUNTANT: export APIs return 403.

### Regression

15. Existing mission list filters + pagination still work.  
16. Site visit report upload + download still ACL-correct.  
17. Ops notifications on status change still fire (N3 unchanged).  
18. Dashboard ops counter strip still loads.

---

## 11. Final readiness assessment

| Question | Answer |
|----------|--------|
| Is Daily Ops core COMPLETE? | **Yes** (P1–P4) |
| Is the next highest-value module Ops Calendar & Reports? | **Yes** (per audit + preference #1) |
| Schema blockers? | **None** |
| Service blockers? | **None** |
| Migration required to start? | **No** (optional later) |
| Implementation READY to start after plan approval? | **SHIPPED** |

**Final status:** Daily Operations P5 is complete. No migration was required.
Dashboard M1–M4 and CRM Admin M1–M4 have since shipped. Remaining product value
is concentrated in **User Administration**, then search/audit, finance CSV, and
deferred N4b/public marketing. See `docs/canon/progress.md` for living status.

### Shipped file map

- `lib/services/operations/calendar/{events,queries,permissions}.ts`
- `lib/services/operations/reports/{summary,overdue,breakdown,export}.ts`
- `app/(app)/admin/operations/calendar/page.tsx`
- `app/(app)/admin/operations/reports/**`
- `app/api/admin/operations/**`
- `components/operations/calendar/**`
- `components/operations/reports/**`

---

## 11b. Portal ops delta (2026-08-29)

- `SiteVisit.disciplines VisitDiscipline[]`; input `GENERAL` expands to all concrete disciplines at write; scalar `discipline` = primary.
- Visits list page: `OperationsCountersStrip showMissions={false}` (mission KPIs stay on missions page only).
- Personal/team task due/reminder use Jalali `DateTimePickerInput`.
- Verify: `npx tsx scripts/live-verify-portal-ops.ts`.

---

## 12. Out of scope (hard stop)

- Dashboard chart library / cross-module Insights
- Notifications N4b
- Finance export phase
- `/admin/users`
- CRM company/project admin CRUD
- Mission ↔ ticket / expense FKs
- Reopen COMPLETED/CANCELLED/CLOSED
- PUSH notifications
- Public marketing pages

---

## 13. Handoff note for implementers

1. Read this plan + ADR-001…022 + operations `transitions.ts` / `permissions.ts`.  
2. Implement services before UI.  
3. Keep calendar read-only in M1–M4.  
4. Update `docs/canon/progress.md` only when a milestone ships.  
5. Commit only when asked.
