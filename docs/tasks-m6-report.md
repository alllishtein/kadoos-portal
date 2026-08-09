# Personal Tasks M6 Report — Dashboard Today’s Tasks Widget

> **Status:** Complete  
> **Date:** 2026-08-09  
> **Scope:** Read-only dashboard “today’s tasks” widget (composition-only)  
> **Plan:** `docs/tasks-implementation-plan.md` · **ADR:** ADR-046  
> **Constraint:** No schema changes; query ownership stays in `lib/services/tasks/`

---

## 1. Architecture

| Piece | Mechanism |
|-------|-----------|
| Domain query | `listDueTodayOrOverdue` in `lib/services/tasks/queries.ts` — PENDING + `dueAt <=` end-of-local-today (overdue + due today; undated excluded); owner-scoped via `listMyTasks` |
| Dashboard projection | `getDashboardTasksOverview` in `lib/services/dashboard/tasks.ts` — top 5 items + `totalDue` |
| Widget registry | `tasks` in `widgets.ts`, gated on `tasks.self` (not `dashboard.*`) — universal personal widget (ADR-046 / L1) |
| Composition cache | Same `unstable_cache` / `DASHBOARD_CACHE_TAG` / role+userId+month key as `getDashboardOverview` |
| Invalidation | `lib/actions/tasks.ts` calls `revalidateDashboardCache()` after mutations |
| UI | `components/dashboard/tasks-overview.tsx` inside existing `DashboardSection` |
| Summary API | Additive `summary.tasks` on existing `DashboardOverview` DTO (no breaking reshape) |

---

## 2. Files added / modified

### Added

- `lib/services/dashboard/tasks.ts`
- `components/dashboard/tasks-overview.tsx`
- `docs/tasks-m6-report.md`

### Modified

- `lib/services/tasks/queries.ts` — `listDueTodayOrOverdue`
- `lib/services/tasks/index.ts` — export
- `lib/services/dashboard/widgets.ts` — register `tasks` + comment
- `lib/services/dashboard/permissions.ts` — `hasTasksWidgetAccess`
- `lib/services/dashboard/overview.ts` — additive `tasks` field
- `lib/actions/tasks.ts` — dashboard cache revalidation
- `app/(app)/dashboard/page.tsx` — render widget
- Docs: plan, progress, handoff, project-spec, ADR-046, README, `.cursorrules`

---

## 3. Verification

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | Pass |
| Scoped eslint (touched files) | Pass |
| `npm run build` | Pass |

### Manual test plan (operator)

1. User with 2 overdue + 1 due-today PENDING tasks → dashboard widget `totalDue=3`, list shows up to 5 titles with Jalali due labels.
2. Complete one of those tasks → revisit `/dashboard` (or wait for TTL / action revalidation) → `totalDue=2`.
3. User with zero due/overdue PENDING tasks → empty state «کاری برای امروز نیست», not a blank card.
4. **EXTERNAL_USER:** `/dashboard` is reachable (`APP_NAV` داشبورد; `requireAuth` only). With `tasks.self`, they see the tasks widget even when no other domain widgets apply. (No separate EXTERNAL_USER-only dashboard surface exists — same `/dashboard` page.)

---

## 4. Non-goals

- Cross-user / admin task visibility
- New Prisma migration or `dashboard.tasks` permission key
- Separate cache for this widget
- Undated tasks in the “due today” set
- Changes to My Day strip (tickets/visits/missions)

---

## 5. STOP

Personal Tasks **M1–M6** is fully complete end-to-end under ADR-046.
