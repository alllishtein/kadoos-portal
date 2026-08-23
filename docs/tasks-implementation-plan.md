# Personal Tasks / To-Do Module — Implementation Plan

> **Status:** M1–M6 COMPLETE (2026-08-09) · **M7 COMPLETE (2026-08-22)** —
> WEEKLY/MONTHLY/WEEKDAYS + checklist + snooze · **M8 COMPLETE (2026-08-22)** —
> due chips + highlight undo + My Day strip  
> **Bounded context:** `lib/services/tasks/`  
> **Companion ADR:** **ADR-046 Accepted** —
> `docs/architecture/ADR-046-tasks-bounded-context.md`  
> **QA checklist:** `docs/tasks-m5-qa-checklist.md`  
> **Reports:** `docs/tasks-m1-report.md` … `docs/tasks-m8-report.md`

> **ADR numbering note:** Early draft referred to “ADR-039.” That number is
> already allocated to User Profile & Avatar
> (`docs/architecture/ADR-039-user-profile-and-avatar.md`). Tasks uses
> **ADR-046**.

---

## 1. Product summary (from stakeholder)

A personal task / to-do list scoped **strictly** to the signed-in user — not an
admin or team-management surface. Any authenticated user who holds
`tasks.self` can:

| # | Requirement | Design mapping |
|---|-------------|----------------|
| 1 | Create tasks with title + optional description + optional due date/time | `Task.title` (required); `description?`; `dueAt?` |
| 2 | Optional reminder date/time | `reminderAt?` + `reminderSentAt?` for send dedupe |
| 3 | Priority | Enum `TaskPriority`: `LOW` \| `NORMAL` \| `HIGH` (default `NORMAL`) |
| 4 | Mark DONE / CANCELLED | Enum `TaskStatus`: `PENDING` \| `DONE` \| `CANCELLED`; set `completedAt` when transitioning to `DONE` |
| 5 | Recurrence | `NONE` \| `DAILY` \| `WEEKLY` \| `MONTHLY` \| `WEEKDAYS`; complete spawns next occurrence |
| 6 | Checklist | `TaskChecklistItem` (max 20); spawn copies titles unchecked |
| 7 | Snooze reminder | `HOUR` / `TOMORROW` / `CUSTOM`; clears `reminderSentAt` |

**Audience (locked):** `tasks.self` is granted to **every authenticated role**,
including `EXTERNAL_USER`. Tasks is personal productivity, not an ERP admin
capability. Ownership remains actor-scoped regardless (§2).

**Out of scope for the core list product:** see §9 Non-goals. **M6** dashboard
widget is **shipped** (composition-only; see §8).

---

## 2. Locked decision — owner-only access (critical)

This is **not** a management module.

| Rule | Detail |
|------|--------|
| **Ownership** | `Task.userId` is always `actor.id` on create. Clients never supply or override owner. |
| **Service scope** | Every read/write/list/delete uses `where: { userId: actor.id }` (plus task id where applicable). |
| **No cross-user visibility** | There is **no** admin / manager / peer view of another user’s tasks in v1. |
| **SUPER_ADMIN included in the lock** | Even `SUPER_ADMIN` does **not** see or mutate another user’s tasks through this module in v1. |
| **No manage-all permission** | Do **not** introduce `tasks.manage_all` (or equivalent) in v1. |
| **`EXTERNAL_USER` in the actor set** | **Locked:** `EXTERNAL_USER` **is** granted `tasks.self`. Inclusion means EXTERNAL_USER is in the set of actors who may use personal Tasks — **not** a change to the ownership rule. |

**Product consequence:** turning Tasks into an oversight / assignment feature
later is a **new product decision + new ADR**, not a quiet “improvement” on
v1 services. Tickets already cover delegation and work assignment. Locked in
**ADR-046**.

---

## 3. Schema (shipped M1)

Additive migration `20260808180000_tasks_m1_foundation`: enums
`TaskStatus` / `TaskPriority` / `TaskRecurrence` + model `Task` with indexes
`[userId, status]`, `[userId, dueAt]`, `[reminderAt]`, `[parentTaskId]`.
Self-relation `parentTaskId` `onDelete: SetNull` for recurrence chains.

---

## 4. Permissions (catalog — ADR-037)

| Key | Meaning | Default seed (**locked**) |
|-----|---------|---------------------------|
| `tasks.self` | Read/write **own** tasks only | **All authenticated roles**, including `EXTERNAL_USER` |

Always-allowed in site-feature intersection (like `search.global`). Re-seed
system AppRoles after deploy so DB packs include the key.

---

## 5. Service surface (shipped)

```
lib/services/tasks/
  permissions.ts / queries.ts / create.ts / update.ts
  complete.ts      # DAILY spawn in TX (M4)
  cancel.ts        # never spawns
  delete.ts
  notify.ts        # TASK_REMINDER (M2)
  reminders.ts     # dispatchDueTaskReminders (M2)
```

---

## 6. Reminder delivery (shipped M2)

- `NotificationEventKey.TASK_REMINDER` / `NotificationCategory.TASKS`
- Defaults **IN_APP + EMAIL** (no SMS); existing preference opt-out
- Cron: `POST /api/cron/tasks/remind` (`CRON_SECRET`)
- Ops: schedule every **1–5 minutes** alongside notifications dispatch

---

## 7. API / UI (shipped M1–M3)

| Surface | Purpose |
|---------|---------|
| `GET/POST /api/tasks` | List + create |
| `GET/PATCH/DELETE /api/tasks/[id]` | Get / update / delete |
| `POST /api/tasks/[id]/complete` | Mark DONE (+ DAILY spawn) |
| `POST /api/tasks/[id]/cancel` | Mark CANCELLED |
| `POST /api/cron/tasks/remind` | Reminder dispatch |
| `app/(app)/tasks/` | Daily list, quick-add, edit/complete |
| Nav | `tasks.self` — sidebar + More sheet (no new bottom-nav slot) |
| Dashboard “today’s tasks” | **M6 — COMPLETE** (`docs/tasks-m6-report.md`) |

---

## 8. Milestones

| Phase | Deliverable | Status |
|-------|-------------|--------|
| **M0** | This plan | **COMPLETE** |
| **M1** | Schema + owner-scoped services + `tasks.self` + thin APIs | **COMPLETE** — `docs/tasks-m1-report.md` |
| **M2** | Reminder cron + `TASK_REMINDER` (IN_APP + EMAIL) | **COMPLETE** — `docs/tasks-m2-report.md` |
| **M3** | `/tasks` UI + Dialog + More/sidebar nav | **COMPLETE** — `docs/tasks-m3-report.md` |
| **M4** | DAILY recurrence spawn on complete | **COMPLETE** — `docs/tasks-m4-report.md` |
| **M5** | Manual QA checklist + ADR-046 + canon closeout | **COMPLETE** — `docs/tasks-m5-qa-checklist.md` |
| **M6** | Dashboard “today’s tasks” read-only widget | **COMPLETE** — `docs/tasks-m6-report.md` |
| **M7** | WEEKLY/MONTHLY/WEEKDAYS + checklist + snooze | **COMPLETE** — `scripts/verify-tasks-m7.ts` |

**Personal Tasks module (M1–M7) is complete.** Owner-only lock (ADR-046) unchanged.

---

## 9. Non-goals (v1 core / M1–M5)

- Admin / manager visibility into other users’ tasks (including SUPER_ADMIN)
- Task assignment / delegation (use **Tickets**)
- File attachments
- Recurrence beyond the shipped enum (`NONE`/`DAILY`/`WEEKLY`/`MONTHLY`/`WEEKDAYS`)
- SMS for task reminders
- WebSocket / realtime task sync
- (Historical) Dashboard today’s-tasks widget was deferred from M1–M5 — **shipped in M6**

---

## 10. Locked decisions (stakeholder-confirmed)

| # | Topic | Decision |
|---|-------|----------|
| L1 | Audience | **`EXTERNAL_USER` included** in `tasks.self` |
| L2 | Reminder channels | **`IN_APP` + `EMAIL`**; no SMS; existing prefs only |
| L3 | Dashboard | **Yes — M6 shipped** (widget for every `tasks.self` holder) |

---

## 11. Known environment notes

### Prisma generate DLL lock (Windows)

Local `npx prisma generate` can fail with **EPERM** renaming
`query_engine-windows.dll.node` while `next dev` for kadoos-portal holds the
file. **Workaround:** stop kadoos-portal Next/dev processes, then re-run
generate (verified exit 0 after unlock during M1 follow-up). Unrelated to
Tasks schema correctness; `migrate deploy` remains the CI/prod path.

### System AppRole re-seed

After deploying the `tasks.self` catalog change, run
`npx tsx scripts/seed-system-approles.ts` so users with `appRoleId` receive
the key in DB packs (not only `LEGACY_ROLE_PERMISSIONS` fallback).

### Cron ops

Schedule `POST /api/cron/tasks/remind` with `CRON_SECRET` every 1–5 minutes.
EMAIL delivery still depends on `POST /api/cron/notifications/dispatch`.

---

## 12. Related docs

| Doc | Relevance |
|-----|-----------|
| `docs/architecture/ADR-046-tasks-bounded-context.md` | Accepted ADR |
| `docs/tasks-m5-qa-checklist.md` | Operator smoke |
| `docs/features/messenger/messenger-implementation-plan.md` | Milestone / closeout precedent |
| `docs/mobile-ux-implementation-plan.md` | Dialog sheet / More capacity |
| `docs/tasks-m8-report.md` | Due chips, highlight undo, My Day strip |
| `docs/features/dashboard/dashboard-implementation-plan.md` | M6 widget pattern only |
| `docs/ops/incident-cron-middleware-auth-bypass.md` | Cron auth gotchas |
| `docs/team-tasks-implementation-plan.md` | Assigned board (ADR-047) — **not** this BC |

---

## 13. M8 polish (2026-08-22)

No schema. Owner-only lock unchanged.

| Item | Behavior |
|------|----------|
| Due chips | Local calendar day; Iran week ends Friday; labels امروز / فردا / این هفته / عقب‌افتاده |
| Highlight + undo | Scroll + pulse from `?highlight=`; 8s UI undo; `reopenTask` within 2 minutes |
| My Day | `getMyDaySnapshot` counts + dashboard progress / «همه کارها» |

Verify: `npx tsx scripts/verify-tasks-m8.ts`.

---

## 14. Next step

**M1–M8 complete.** Do not silently add cross-user visibility — that requires
a new ADR superseding ADR-046.
