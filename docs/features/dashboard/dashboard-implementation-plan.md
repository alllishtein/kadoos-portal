# Dashboard & Insights — Implementation Plan

> **Status:** COMPLETE · M1–M6 SHIPPED · CODE WRITTEN: YES  
> **Date:** 2026-07-17 (M6 2026-07-30)  
> **Authority:** Post–CRM Admin closeout audit; `docs/canon/project-spec.md`, `docs/canon/progress.md`, `docs/canon/handoff.md`, ADR-011/022/023/024/025/026/042  
> **Depends on:** Existing domain counter/report services (operations, finance, payroll, recruitment)  
> **Do not:** User admin, N4b delivery dashboard, Finance CSV (separate track), websocket/realtime, schema rewrites, premature chart-library lock-in

---

## 1. Audit summary

### 1.1 Module readiness (platform)

| Module | Status | Dashboard relevance |
|--------|--------|---------------------|
| Authentication | COMPLETE | Role-scoped composition |
| Recruitment | COMPLETE | Pipeline counters exist |
| CRM / Ticketing | COMPLETE | Lists + ACL; **no ticket aggregates** |
| Daily Operations P1–P5 | COMPLETE | Counters + summary/overdue/breakdown + calendar |
| Finance Phase 1 | COMPLETE | Counters + 12-month HTML reports |
| Payroll P1–P5 | COMPLETE | Summary/history/advance reports + CSV |
| Notifications N1–N4 | COMPLETE | Per-user unread only |
| File management | COMPLETE | No KPI surface needed |
| CRM Admin M1–M4 | COMPLETE | List totals + per-row `_count`; no org KPI service |

### 1.2 Dashboard baseline before M1 (`/dashboard`)

`app/(app)/dashboard/page.tsx` already:

- Gates by session role
- Concurrently loads eligible domain counters
- Renders existing strip components for **operations**, **finance**, and **recruitment**
- Shows static “module active” badges (not live health)

**After M4:** payroll, ticket and CRM organization overviews, short-TTL
composition cache, chart-ready DTOs, `GET /api/dashboard/summary`, and the
accessible responsive dashboard shell are shipped. Chart rendering remains an
optional, separately approved enhancement.

### 1.3 Reusable services (prefer compose, not rewrite)

| Domain | Function(s) | Reuse for dashboard? |
|--------|-------------|----------------------|
| Operations | `getOperationsCounters` | ✅ Headline KPIs |
| Operations | `getOperationsSummary`, `getOperationsBreakdown`, `getOverdueMissions` | ✅ Deeper ops widgets (bounded ranges) |
| Operations | `getOperationsCalendar` | ✅ Optional “next 7 days” list (not full calendar) |
| Finance | `getFinanceCounters` | ✅ Month income/expense/net + checks |
| Finance | `getFinanceReports` | ✅ Charts/breakdowns for SUPER_ADMIN + FINANCE_MANAGER only |
| Payroll | `getPayrollSummary`, `getHistoricalPayrollReport`, `getAdvanceRecoveryRegister` | ✅ HR / finance payroll widgets |
| Recruitment | `getRecruitmentCounters` | ✅ Pipeline strip (SUPER_ADMIN + CRM_SUPPORT_AGENT) |
| Notifications | `getUnreadCount` / `getUnreadCountForRequest` | ✅ Personal badge-style KPI |
| CRM Admin | `listCompanies` / `listProjects` totals + `_count` | ⚠️ Acceptable for small org KPI cards; prefer thin dedicated counts later |
| Tickets | `listTickets` + `ticketWhereForRole` | ❌ Need new `groupBy`/count aggregates |

### 1.4 Permission facts that constrain widgets

| Role | Can already see | Cannot see without ACL change |
|------|-----------------|-------------------------------|
| SUPER_ADMIN | All domains | — |
| HR_MANAGER | Payroll reports, CRM org admin | Finance, ops, recruitment review, ticket lists |
| FINANCE_MANAGER | Finance + finance reports + payroll reports | Ops missions/visits, recruitment, CRM admin |
| OPERATIONS_MANAGER | Full ops counters/reports/exports | Finance reports, payroll, CRM admin |
| ACCOUNTANT | Finance counters/transactions; payroll report **reads** | Finance **reports** (`getFinanceReports`); payroll **exports**; tickets |
| FIELD_INSPECTOR | Assigned-project visits only; no missions; no ops exports | Finance, payroll, tickets, CRM admin |
| CRM_SUPPORT_AGENT | Recruitment counters; tickets (role ACL) | Finance, payroll, ops, CRM admin |

**Important:** The product ask for “HR_MANAGER → recruitment” **conflicts with current review ACL** (`isReviewAdmin` = SUPER_ADMIN | CRM_SUPPORT_AGENT only). Plan options:

1. **Preferred (zero ACL change):** HR widgets = payroll + employees + org (companies/projects), not recruitment pipeline.
2. **Explicit follow-on ADR:** grant HR read-only recruitment counters (out of D1 scope unless approved).

### 1.5 Visualization inventory

- Counter strips/cards already exist (ops / finance / recruitment / payroll summary cards).
- Report pages use tables and definition lists.
- Custom Jalali calendar UI exists under operations.
- **No chart library** is installed; no chart components exist.

### 1.6 Performance notes

- Dashboard already uses `Promise.all` for eligible sources.
- Only request-scoped memoization exists (`getUnreadCountForRequest`); no `unstable_cache` for KPIs.
- Scaling risks if composed naively:
  - `getFinanceReports` loads 12 months of transactions then aggregates in memory
  - `getOperationsBreakdown` / `getOverdueMissions` are unpaginated
- Prefer Prisma `count` / `groupBy` / `_sum` for new ticket/CRM KPIs.
- Prefer **bounded windows** (current Persian month, last 7/30 days) on the home dashboard.

---

## 2. Objectives

**Primary:** Replace the static badge hub with a **role-composed Insights dashboard** that reuses domain services and existing counter strips.

**Secondary:** Add the smallest set of **new aggregate queries** where none exist (tickets first; thin CRM org counts second).

**Success means:**

1. Each listed role sees only widgets allowed by existing domain ACL.
2. SUPER_ADMIN gets a multi-domain executive overview without duplicate business rules.
3. FIELD_INSPECTOR sees personal/assigned work only.
4. Zero migrations preferred; additive only if a proven invariant appears (none expected).
5. Charts may render later as progressive enhancement; v1 can ship with cards + tables + simple SVG/CSS bars.

---

## 3. Recommended architecture

### 3.1 Composition over an Insights bus

Follow ADR-023 spirit: **domain services remain SSoT**. Dashboard is a **composition layer**, not a second analytics schema.

```
app/(app)/dashboard/page.tsx
  └─ lib/services/dashboard/
        layout.ts          # role → widget registry
        compose.ts         # Promise.all of allowed sources
        types.ts           # DTOs for widget payloads
        permissions.ts     # thin role → section gates (delegates to domain)
        tickets/           # NEW thin aggregates only if needed
        org/               # OPTIONAL thin counts wrapping Prisma
```

**Rules:**

- Dashboard services **call** domain services; they do not re-encode overdue/finance void/payroll PAID rules.
- Domain permissions stay authoritative (`assert*` / `canAccess*`).
- UI widgets remain presentation-only (ADR-003).

### 3.2 Widget model

Each widget is a declared unit:

| Field | Meaning |
|-------|---------|
| `id` | Stable code (`DSH-OPS-01`) |
| `roles` | Allowed roles |
| `loader` | Async function returning typed payload |
| `priority` | Render order within role layout |
| `kind` | `kpi` \| `list` \| `table` \| `chart-ready` |
| `href` | Deep link into domain UI |

`chart-ready` payloads are structured series/breakdowns suitable for a future chart library **or** CSS/SVG bars in M2–M3.

### 3.3 Page vs API

| Surface | Purpose |
|---------|---------|
| `/dashboard` (RSC) | Primary composition; server-render widgets |
| `GET /api/dashboard/summary` | Optional JSON for progressive refresh / mobile later |
| Domain report APIs | Remain domain-owned; dashboard does not fork them |

v1 can be **page-only** (no new API). Add `/api/dashboard/summary` in M3 if client refresh or mobile needs it.

### 3.4 Caching strategy

| Layer | Approach |
|-------|----------|
| Request | `Promise.all` + optional `cache()` wrappers per loader |
| Short TTL | Next.js `unstable_cache` keyed by `role + userId + jalaliMonth` for expensive aggregates (finance reports, ops breakdown) — **TTL 30–120s** |
| Invalidation | Extend existing `revalidatePath("/dashboard")` from finance/ops mutations; add payroll pay/void + ticket status + recruitment status if widgets depend on them |
| Forbidden | Websocket push, background KPI materialization tables (v1) |
| Exports | Do **not** stream CSV from dashboard; link to domain export routes |

### 3.5 Chart strategy (deferred decision)

- **M1–M2:** cards, tables, ranked lists; optional CSS bar for percentage fields already returned by services.
- **M3:** introduce a chart library **only after** widget DTOs are stable (`chart-ready` series). Candidates stay undecided (Recharts / Chart.js / lightweight SVG).
- No realtime streaming charts.

---

## 4. Role layouts — widgets & KPIs

### 4.1 SUPER_ADMIN — executive overview

| Widget | KPIs / content | Source |
|--------|----------------|--------|
| Org snapshot | Active companies, active projects, assignment count | New thin counts **or** list totals |
| Tickets | Open / pending / closed; unassigned; by department | **New** ticket aggregates |
| Operations | Active/overdue missions; upcoming visits; completion rate (month) | Counters + `getOperationsSummary` |
| Finance | Month income/expense/net; pending checks; 12-mo sparkline-ready series | Counters + `getFinanceReports` |
| Payroll | Current Jalali period gross/net; run status breakdown | `getPayrollSummary` |
| Recruitment | Pipeline by status; unassigned reviews | `getRecruitmentCounters` |
| Notifications | Personal unread | `getUnreadCount` |

### 4.2 HR_MANAGER

| Widget | KPIs | Source |
|--------|------|--------|
| Employees | Active payroll employees; terminated/inactive | Thin employee counts (new small query) |
| Payroll | Period summary totals + run statuses | `getPayrollSummary` |
| Advances | Outstanding / recovery snapshot | `getAdvanceRecoveryRegister` (pageSize small) |
| Organizations | Company/project active counts | CRM list totals / thin counts |
| Recruitment | **Deferred** unless ACL expanded | — |

### 4.3 FINANCE_MANAGER

| Widget | KPIs | Source |
|--------|------|--------|
| Cash flow (month) | Income, expense, net | `getFinanceCounters` |
| Checks | Pending amount; due in 7 days | `getFinanceCounters` |
| Category / company / project | Top breakdowns | `getFinanceReports` |
| Payroll | Paid/locked period net + status | `getPayrollSummary` |
| Monthly series | Last 12 months income/expense | `getFinanceReports.monthly` |

### 4.4 OPERATIONS_MANAGER

| Widget | KPIs | Source |
|--------|------|--------|
| Mission strip | Active, overdue, completed this month | `getOperationsCounters` |
| Visit strip | Upcoming scheduled | Counters |
| Overdue list | Top N overdue missions | `getOverdueMissions` (slice) |
| Workload | Inspector ranking | `getOperationsBreakdown` |
| Summary rates | Completion / closure | `getOperationsSummary` |

### 4.5 ACCOUNTANT — finance read-only

| Widget | KPIs | Source |
|--------|------|--------|
| Month finance strip | Income/expense/net + checks | `getFinanceCounters` only |
| Payroll read | Period totals (no export buttons) | `getPayrollSummary` |
| **Exclude** | Category/company charts from `getFinanceReports` | Reports ACL forbids |

### 4.6 FIELD_INSPECTOR — personal assignments only

| Widget | KPIs | Source |
|--------|------|--------|
| My upcoming visits | Count + short list | Counters + scoped `listSiteVisits` |
| Assigned projects | Count of `ProjectAssignment` for self | Thin personal query |
| **Exclude** | Missions, finance, payroll, tickets, exports | Existing ACL |

### 4.7 Other roles (not in ask, for completeness)

| Role | Suggested v1 |
|------|--------------|
| CRM_SUPPORT_AGENT | Keep recruitment strip; add ticket backlog widgets when ticket aggregates ship |
| DEPARTMENT_LEADER | Ticket department backlog (after ticket aggregates) |
| EXTERNAL_USER | Minimal: unread + own open tickets count |

---

## 5. Charts (progressive)

| Chart (later) | Data already available? | Roles |
|---------------|-------------------------|-------|
| Finance monthly income vs expense | Yes — `getFinanceReports.monthly` | SUPER_ADMIN, FINANCE_MANAGER |
| Finance category pie/bars | Yes — category totals | SUPER_ADMIN, FINANCE_MANAGER |
| Ops status breakdown | Yes — `getOperationsSummary` | SUPER_ADMIN, OPERATIONS_MANAGER |
| Inspector workload bars | Yes — breakdown | SUPER_ADMIN, OPERATIONS_MANAGER |
| Payroll status breakdown | Yes — `getPayrollSummary` | Payroll report roles |
| Ticket aging / status | **No** — needs new aggregates | Ticket-capable roles |
| Recruitment funnel conversion | Partial — counters only; rates need new math | Review admins |

v1 may show the same data as **tables or CSS bars** without choosing a library.

---

## 6. APIs

### 6.1 v1 (preferred)

No new HTTP APIs required. Server Components call `composeDashboard(actor)`.

### 6.2 Optional M3

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/dashboard/summary` | Role-composed JSON payload |
| GET | `/api/dashboard/widgets/[id]` | Lazy widget fetch (heavy finance/ops) |

Auth: session required. Authorization: same role gates as page. Errors: reuse existing domain error mappers or a thin dashboard mapper.

**Do not** duplicate domain export endpoints.

---

## 7. Permissions matrix (dashboard sections)

| Section | SUPER_ADMIN | HR_MANAGER | FINANCE_MANAGER | OPERATIONS_MANAGER | ACCOUNTANT | FIELD_INSPECTOR |
|---------|:-----------:|:----------:|:---------------:|:------------------:|:----------:|:---------------:|
| Org overview | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Tickets | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Operations | ✅ | ❌ | ❌ | ✅ | ❌ | ✅ (scoped) |
| Finance counters | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ |
| Finance reports/charts | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Payroll summary | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| Recruitment pipeline | ✅ | ❌* | ❌ | ❌ | ❌ | ❌ |
| Personal unread | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

\*Unless a separate ADR expands recruitment read ACL for HR.

Always re-check in services; UI hiding is UX only (ADR-004).

---

## 8. Milestones

### M1 — Composition shell + existing strips (no new aggregates) ✅ COMPLETE

**Delivered**

- `lib/services/dashboard/{permissions,widgets,overview,payroll}.ts`
- Role → widget registry cross-checked against domain permission helpers
- Registry-driven RSC `/dashboard`; no dashboard API
- Existing operations, finance and recruitment counters preserved
- Payroll overview for SUPER_ADMIN, HR_MANAGER, FINANCE_MANAGER and ACCOUNTANT:
  latest period/run, active employee total, gross/net and paid state
- FIELD_INSPECTOR retains assigned-project visit scope and sees no mission data
- Static module badges replaced with the role's live widget list
- Reusable Persian dashboard card/section and domain overview components

**Exit:** met — every target role receives only its registry-approved existing
domain data; empty roles render safely. No query duplication, migration, chart,
cache or realtime behavior.

### M2 — Ticket + org KPI aggregates (still zero migration) ✅ COMPLETE

**Delivered**

- `lib/services/dashboard/tickets.ts` using `ticketWhereForRole` + Prisma counts
- `lib/services/dashboard/organizations.ts` with CRM-admin ACL and direct
  company/project/distinct-assignee aggregates
- SUPER_ADMIN ticket + organization widgets
- CRM_SUPPORT_AGENT creator/assignee/overdue-assignee ticket widgets, still
  scoped to the existing general-department visibility predicate
- HR_MANAGER organization widgets; recruitment remains excluded by the
  unchanged review ACL
- Reusable Persian ticket and organization overview components
- Explicit zero-migration overdue proxy: ~~non-closed tickets created more than
  seven days ago~~ **Superseded by ADR-044** — dueAt breach + at-risk KPIs.

**Exit:** met — ticket backlog KPIs do not load full ticket lists, organization
counts do not load list rows, and no API, migration, cache or chart was added.

### M3 — Caching + chart-ready DTOs + optional summary API ✅ COMPLETE

**Delivered**

- 45s `unstable_cache` composition in `getDashboardOverview`, tagged
  `dashboard`, keyed by `role + userId + Jalali month`
- FIELD_INSPECTOR always bypasses composition cache
- Auth/session objects and permission matrices are never cached as payloads
- `lib/services/dashboard/charts.ts` chart-ready DTOs:
  - payroll trend (last paid/historical runs gross/net)
  - finance trend (`getFinanceReports.byMonth`; report ACL only)
  - ticket trend (last 6 Jalali months created counts via `ticketWhereForRole`)
  - operations trend (last 6 Jalali months completed missions / closed visits;
    inspector stays project-scoped)
- `GET /api/dashboard/summary` returns `{ summary: DashboardOverview }` via
  `getDashboardSummary` (alias of composition; no duplicated queries)
- Domain mutations expire the `dashboard` tag with `{ expire: 0 }`
- No chart library, no chart UI rendering, no migration, no realtime

**Exit:** met — short-TTL cache without cross-user leaks; chart DTOs stable for
a future library decision; summary API ACL matches the page.

### M4 — Polish, accessibility, docs/ADR closeout ✅ COMPLETE

**Delivered**

- Accessible route loading state with reduced-motion-safe skeletons
- Screen-reader-friendly empty state for roles without management widgets
- Semantic access-summary definition list, section `aria-labelledby`
  relationships, card headings, and labeled KPI groups
- Visible keyboard focus for section links
- Mobile-first one-column card grids with consistent height/padding and
  responsive expansion
- Persian section descriptions and copy consistency
- API/DTO verification: role registry, inspector cache bypass, accountant
  report exclusion, Operations isolation, and dataset/label alignment
- ADR-025 full text plus source-of-truth documentation closeout

**Exit:** met — Dashboard & Insights is COMPLETE for v1 scope.

### M5 — Chart rendering ✅ COMPLETE

**Delivered**

- `recharts` as the chart library (client-only islands; no heavier BI suite)
- Shared `components/dashboard/charts/chart-shell.tsx`: blueprint chrome,
  loading skeleton, class error boundary (per-widget isolation), and
  visually-hidden (`sr-only`) data summaries for screen readers
- Trend bar charts over existing chart-ready DTOs only — no DTO reshape,
  no new Prisma queries, no composition/API ACL changes:
  - ticket created counts (SUPER_ADMIN + CRM_SUPPORT_AGENT)
  - payroll gross/net historical runs (payroll report roles)
  - finance income/expense by month (finance **report** ACL only)
  - operations completed missions / closed visits (ops widget roles;
    inspector stays project-scoped via existing DTO construction)
- Each chart lazy-loaded via `next/dynamic` with `ssr: false` so recharts
  never enters the server bundle and is not requested for roles that never
  mount that island
- Mount gate is always `overview.charts.<domain> != null` — never a
  re-derived role check in a component
- **ACCOUNTANT** continues to see finance counters + payroll widgets but
  does **not** receive `charts.finance` (null from `canAccessFinancialReports`
  in `charts.ts`) and therefore never mounts the finance chart
- FIELD_INSPECTOR composition cache bypass unchanged
- Zero migrations; zero summary API contract changes

**Exit:** met — chart rendering is a follow-on enhancement to M1–M4; all four
series render from stable DTOs under existing ACL; accountant report boundary
preserved; client-bundle discipline matches Sprint 4 / search-dialog pattern.

### M6 — Today’s Activity ✅ COMPLETE

**ADR:** `docs/architecture/ADR-042-dashboard-today-activity.md`

**Delivered**

- Widget `todayActivity`: today’s website page views, new signups, new tickets
- Page views reuse `WebsiteAnalyticsEvent` (no new capture table / no AuditEvent)
- Signups = `User.createdAt` today; tickets = ACL-scoped `Ticket.createdAt` today
- Composed ACL: Website CMS access / `users.read` / `dashboard.tickets`; null
  metrics when denied (ACCOUNTANT / FIELD_INSPECTOR stock packs excluded)
- Hourly `kind: "today_activity"` recharts area chart (lazy client island)
- Client polls `GET /api/dashboard/summary` every 45s (ADR-025 TTL)
- Smoke: `scripts/verify-dashboard-today-activity.ts`
- **No migration**

**Exit:** met — near-real-time today KPIs without a second analytics store.

### Out of scope (explicit)

- Websocket / live updates
- Cross-module OLAP / warehouse
- User admin widgets (depends on `/admin/users`)
- N4b delivery dashboard
- Finance CSV from dashboard
- Changing ticket round-robin or ops ACL
- HR recruitment pipeline without ACL ADR

---

## 9. Implementation order

1. **Inventory lock** — widget registry + role matrix (this plan).  
2. **M1 compose shell** — reuse counters + payroll summary.  
3. **M2 ticket/org aggregates** — highest missing executive value.  
4. **M3 heavy widgets + cache + optional API**.  
5. **Chart library ADR** only after DTOs used in production for ≥1 milestone.  
6. **M4 docs/ADR closeout**.

Stop after each milestone for review (same cadence as Payroll / Ops / CRM Admin).

---

## 10. Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Scope creep into a separate analytics DB | High | Composition-only; no KPI tables in v1 |
| HR recruitment expectation vs ACL | Medium | Document preferred deferral; require ADR to expand |
| ACCOUNTANT seeing finance reports via dashboard | High | Call `getFinanceCounters` only; never `getFinanceReports` for ACCOUNTANT |
| FIELD_INSPECTOR data leak (missions / other projects) | High | Reuse ops counters/list ACL only; no bypass |
| Slow dashboard from `getFinanceReports` / unpaginated overdue | Medium | Cache + slice Top N + lazy/optional widgets |
| Divergent overdue definitions | Medium | Keep importing `overdueMissionWhere` / counters |
| Chart library churn | Low | Defer until M3; ship CSS/tables first |
| Stale KPI after mutations | Medium | Broaden `revalidatePath("/dashboard")` |
| Duplicate business rules in dashboard services | High | Forbid domain logic copies; wrap domain functions |

---

## 11. Acceptance criteria (track-level)

- [x] M1 role layouts grant no new domain powers
- [x] Existing ops/finance/recruitment strips remain correct after refactor
- [x] Payroll appears for HR_MANAGER / FINANCE_MANAGER / ACCOUNTANT / SUPER_ADMIN
- [x] FIELD_INSPECTOR sees only assigned-project visit KPIs
- [x] Ticket aggregates (M2) respect `ticketWhereForRole`
- [x] Zero migrations through M4
- [x] No websocket; no chart library required for M1–M4
- [x] `tsc --noEmit` + scoped eslint pass for M4
- [x] Short-TTL composition cache without cross-user leaks
- [x] Summary API reuses composition and preserves ACL
- [x] Loading/empty states and semantic accessibility polish
- [x] Docs + ADR-025 closeout

---

## 12. Manual smoke checklist (for implementation)

1. SUPER_ADMIN: see ops + finance + recruitment + payroll + ticket/org widgets.  
2. HR_MANAGER: payroll + organization widgets; **no** finance/ops/recruitment unless ACL ADR.  
3. FINANCE_MANAGER: finance counters + payroll; finance chart DTO present in summary JSON.  
4. OPERATIONS_MANAGER: ops counters; ops chart DTO present; no finance.  
5. ACCOUNTANT: finance counters + payroll read; **no** finance chart DTO.  
6. FIELD_INSPECTOR: upcoming visits for assigned projects only; no missions; cache bypass.  
7. `GET /api/dashboard/summary` unauthenticated is denied by the existing
   Auth.js gate (login redirect at the app boundary; route guard returns 401 if
   reached); authenticated role payload matches page ACL.  
8. Mutation of a ticket/finance/ops/payroll/org row expires dashboard cache tag.  
9. Regression: domain report pages and CSV exports unchanged; no chart UI rendered.

---

## 13. Final readiness

| Question | Answer |
|----------|--------|
| Business modules complete enough? | **YES** |
| Reusable aggregates exist? | **YES** |
| Migration required to start? | **NO** |
| Chart library required to start? | **NO** |
| Architecture READY? | **YES — composition layer** |
| M1–M4 complete? | **YES — DASHBOARD COMPLETE** |
| Optional future work | Deeper trends, cache hit-rate tuning |
| Recommended next module | **User Administration** |

**Final assessment:** Dashboard v1 is production-ready within its documented
ACL and short-staleness boundaries. Chart rendering (M5 / ADR-026) ships as an
approved follow-on over existing DTOs. The next recommended module is User
Administration.

---

## 14. Next module recommendation

**Recommend: User Administration.**

The `User` model already carries role and active-state fields, but staff
accounts are still created through seed/database workflows and no
`/admin/users` page or user-domain service exists. A SUPER_ADMIN-only,
audited lifecycle surface would remove privileged manual database work and
support every existing assignment boundary (payroll employees, project
assignments, department operators, ticket routing, and role-based dashboards).

Search & Global Audit is broader and needs an explicit cross-domain indexing
and retention design. Finance CSV/reporting improvements are valuable but
narrower because core Finance reports already exist. The public marketing site
does not reduce internal operational risk. No next-module code is included in
Dashboard M4.

---

## 15. Optional future enhancements

- ~~Select and render a chart library only after separate approval.~~ **Done (M5 / ADR-026).**
- ~~Add per-widget error isolation if individual loaders must fail independently.~~ **Done (chart-shell error boundary).**
- Measure cache hit rate before considering role-shared non-personal fragments.
- ~~Replace the temporary seven-day ticket-overdue proxy with an approved SLA or
  `dueAt` model.~~ **Done (ADR-044 COMPLETE)** — dueAt KPIs, sweep, UI chips.
- Add authenticated mobile-client contract tests for the summary API.
- Address platform-wide build warnings (deprecated middleware convention and
  broad storage tracing) outside Dashboard scope.

---

## 16. Visual shell refresh (UI-only, 2026-08-10)

Presentation-only polish — **no** composition/ACL/DTO changes:

- `DashboardGreeting` replaces the dry role/access definition list.
- `DashboardSection` panels use per-domain accent rails (`line` / `signal` /
  `blueprint` / `paper` / `neutral`).
- `DashboardCard` + `DashboardKpiGrid` replace the shared-border identical KPI
  sheet; cards support `tone` + optional `featured` hierarchy.
- My Day uses a blueprint header + per-column accent bars; finance/ops/payroll/
  tickets/tasks/org overviews render through the new KPI mosaic (admin domain
  counter strips elsewhere unchanged except recruitment pipeline chips).
- Chart shell / empty state / loading skeleton aligned to the same chrome.

### 16.1 Chart differentiation (same day follow-on)

Each domain chart now has a distinct **type + palette** (still blueprint tokens
only — ADR-026 / no recharts defaults):

| Domain | Type | Accent / series colors |
|--------|------|------------------------|
| Finance | Area (+ gradients) | line income · signal expense |
| Payroll | Line (dashed gross) | blueprint gross · line net |
| Tickets | Grouped bar | blueprint created · signal breached · amber at-risk |
| Operations | Combo (bar + line) | line visits · blueprint missions |
| Today activity | Area (+ gradients) | line views · blueprint signups · signal tickets |

`DOMAIN_CHART` in `chart-theme.ts` is the single source for accent / kind label /
series fills; `ChartShell` shows the kind badge (`AREA` / `LINE` / `BAR` / `COMBO`).
