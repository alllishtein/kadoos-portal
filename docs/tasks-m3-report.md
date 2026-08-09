# Personal Tasks M3 Report — UI, Nav, Server Actions

> **Status:** Complete  
> **Date:** 2026-08-09  
> **Scope:** `/tasks` personal list UI + Dialog forms + More/sidebar nav — **no M4 recurrence spawn**  
> **Constraint:** M4 (DAILY recurrence + further mobile entry polish) and M6 (dashboard widget) **not started**  
> **Plan:** `docs/tasks-implementation-plan.md`

---

## 1. Architecture

| Piece | Mechanism |
|-------|-----------|
| Page | RSC `app/(app)/tasks/page.tsx` — `tasks.self` gate, `listMyTasks` (owner-scoped), serializes DTOs |
| Client shell | `TasksWorkspace` — quick-add, list, create/edit Dialog, ConfirmDialog |
| Mutations | `lib/actions/tasks.ts` → M1 services; Persian errors; `revalidatePath("/tasks")` |
| Nav | `APP_NAV_ITEMS` `/tasks` with `anyOf: ["tasks.self"]` — sidebar + overflow **More** sheet |
| Highlight | `?highlight=[id]` from M2 notification href — scrollIntoView + brief blueprint ring |

### 1.1 List UI choice — not ResponsiveTable

Used a **simple sectioned checklist** (`TaskList`) instead of `responsive-table.tsx`.

**Why:** A personal todo is already a single-column list on every breakpoint (checkbox + title + due). Table/card duality adds chrome without improving scan or complete/edit. Grouping (overdue / today / upcoming / no-due / done) fits sections better than columns.

Dialog / ConfirmDialog still reuse Ph4/Ph6 primitives (bottom sheet &lt; md, centered md+).

---

## 2. Files added / modified

### Added

- `app/(app)/tasks/page.tsx`
- `components/tasks/types.ts`
- `components/tasks/task-priority-badge.tsx`
- `components/tasks/task-quick-add.tsx`
- `components/tasks/task-form.tsx`
- `components/tasks/task-list.tsx`
- `components/tasks/tasks-workspace.tsx`
- `lib/actions/tasks.ts`
- `docs/tasks-m3-report.md`

### Modified

- `lib/constants/app-nav.ts` — «کارهای من» / `TSK-01`
- `docs/canon/progress.md`
- `docs/tasks-implementation-plan.md` — M3 status

---

## 3. UX surface

| Control | Behavior |
|---------|----------|
| Quick-add | Title only → `createTaskAction` (`priority=NORMAL`) |
| گزینه‌های بیشتر | Full create Dialog (due/reminder/priority/recurrence) |
| Checkbox | Optimistic `completeTaskAction` → moves to done section |
| Row tap | Edit Dialog |
| Recurrence select | Persists `NONE`/`DAILY` field only — **M4** wires spawn |
| Cancel / Delete | `ConfirmDialog` (Ph6) |
| Groups | Overdue → today → upcoming → collapsible no-due → collapsible done |

---

## 4. Verification

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | Pass |
| Scoped eslint | Pass (after props-sync fix; no setState-in-effect) |
| `npm run build` | Pass |

### Manual test recipe

1. Sign in (incl. EXTERNAL_USER) → sidebar or More → «کارهای من».
2. Quick-add a title → appears under بدون مهلت / today as applicable.
3. Tap checkbox → optimistic DONE → section «انجام‌شده».
4. گزینه‌های بیشتر / edit → Dialog is bottom sheet on mobile, centered on desktop.
5. Open `/tasks?highlight=<id>` → scrolls to row and briefly highlights.
6. Delete → ConfirmDialog required.
7. Spot-check: UI only calls owner-scoped actions/services — no admin cross-user surface.

---

## 5. Explicit non-goals (M3)

- DAILY recurrence auto-spawn (M4)
- New bottom-nav primary slot
- Dashboard today’s-tasks widget (M6)
- ADR-046
- Soft-delete / attachments / assignment

---

## 6. STOP — M4 not started

Do not implement recurrence spawn or the dashboard widget until those milestones are approved.
