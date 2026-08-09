# ADR-046 — Personal Tasks Bounded Context

**Status:** Accepted  
**Date:** 2026-08-09  
**Scope:** Personal Tasks / To-Do module (M1–M6 fully shipped)  
**Plan:** `docs/tasks-implementation-plan.md`  
**Reports:** `docs/tasks-m1-report.md` … `docs/tasks-m6-report.md`,  
`docs/tasks-m5-qa-checklist.md`  
**Related:** ADR-002/003/004 (services, thin UI, ACL), ADR-018/019/021
(Option A notifications + cron), ADR-025 (dashboard composition), ADR-037
(`tasks.self`), ADR-020 (channel noise / preferences)

## Context

Authenticated users need a **personal** productivity to-do list (title,
optional description/due/reminder, priority, DONE/CANCELLED, optional DAILY
recurrence) that is not tickets, not messenger, and not an admin oversight
surface.

M1–M4 delivered additive `Task` schema, owner-scoped services + thin APIs,
`TASK_REMINDER` (IN_APP + EMAIL) with cron dispatch, `/tasks` UI (More sheet +
sidebar entry), and DAILY spawn-on-complete. M5 is docs closeout (QA checklist
+ this ADR). Dashboard “today’s tasks” (**M6**) is a thin composition projection
from `lib/services/tasks/` (ADR-025); gated on `tasks.self`, not a domain
`dashboard.*` key.

## Decision

### 1. Bounded context

Personal Tasks lives under `lib/services/tasks/`, with thin `/api/tasks/**`
routes, `lib/actions/tasks.ts` for UI mutations, and UI under
`app/(app)/tasks/**` + `components/tasks/*`. Components stay presentation-only
(ADR-003). Authorization uses permission key `tasks.self` (ADR-037), always
enforced again in services (ADR-004).

### 2. Owner-only invariant (locked — no admin bypass)

- `Task.userId` is always `actor.id` on create; clients never set owner.
- Every list/get/update/complete/cancel/delete scopes `where: { userId: actor.id }`.
- Cross-user access returns **NOT_FOUND** (not FORBIDDEN) to avoid existence
  leaks.
- **No role**, including `SUPER_ADMIN`, may read or mutate another user’s
  tasks through this module in v1.
- There is **no** `tasks.manage_all` / admin Tasks browser in v1.

Any future cross-user visibility or assignment requires a **new ADR** that
explicitly supersedes this section — not a quiet service “improvement.”

### 3. Audience

`tasks.self` is granted to **every** authenticated role, including
`EXTERNAL_USER` (personal productivity). Inclusion does not weaken ownership.
Site-feature intersection always allows `tasks.self` (same pattern as
`search.global`) so personal Tasks is not accidentally feature-flagged off.

### 4. Notifications

- Additive `NotificationEventKey.TASK_REMINDER` under
  `NotificationCategory.TASKS` (own preference row — not SYSTEM/MESSENGER).
- Default channels: **IN_APP + EMAIL**; **no SMS** in v1 (locked L2).
- Emit via awaited `emitNotification` from reminder dispatch (Option A /
  ADR-018/019). Recipient is always `task.userId` only.
- Cron: `POST /api/cron/tasks/remind` with `CRON_SECRET` bearer (ADR-021
  pattern). Idempotency via `reminderSentAt` claim.
- Users opt out through the **existing** preference system only.

### 5. DAILY recurrence

- Only `completeTask` spawns; `cancelTask` never spawns.
- Same transaction: PENDING→DONE, then if `recurrence === DAILY` create one
  child with `parentTaskId`, copied title/description/priority/recurrence/owner,
  `status=PENDING`, `reminderSentAt=null`.
- **UTC date-offset:** +1 day via `Date#setUTCDate` (DB stores UTC; Jalali is
  display-only). If `dueAt` set → `dueAt + 1 UTC day`; if null → child stays
  undated. If both `reminderAt` and `dueAt` set → preserve ms gap on the new
  due; if only `reminderAt` → `reminderAt + 1 UTC day`.
- Idempotency: complete only when status is PENDING; guarded `updateMany`;
  re-complete DONE → CONFLICT and no second child.

### 6. UI and nav

- Primary surface `/tasks` with quick-add, sectioned list, Dialog forms
  (bottom sheet mobile / centered desktop), ConfirmDialog for cancel/delete.
- Mobile entry via existing **More** sheet; desktop via sidebar. **No** new
  bottom-nav primary slot (Mobile UX capacity).
- Notification href: `/tasks?highlight={taskId}`.
- Dashboard “today’s tasks” (**M6**): composition-only widget calling
  `listDueTodayOrOverdue` (PENDING, `dueAt <=` end-of-today); registered for
  every `tasks.self` holder; reuses dashboard short-TTL cache + tag
  invalidation from task mutations.

### 7. Non-goals

- Admin/manager visibility or task assignment (use Tickets).
- Weekly/monthly/custom recurrence beyond DAILY.
- Subtasks, attachments, SMS reminders.
- WebSocket realtime sync.
- Cross-user task aggregates on the dashboard (widget remains per-actor only).

## Consequences

**Positive**

- Clear personal ownership boundary aligned with notifications/payroll
  self-service precedents.
- Reuses Notifications + RBAC platforms without a second notify stack.
- DAILY chain is explicit, transactional, and idempotent.

**Negative / cost**

- SUPER_ADMIN cannot support-debug another user’s tasks without a future ADR.
- Reminder latency depends on ops crontab (suggest 1–5 minutes) plus EMAIL
  dispatch cron.
- Local Windows `prisma generate` can EPERM-lock if `next dev` holds the
  query-engine DLL — stop the kadoos-portal dev server before generate
  (documented in plan / M1–M2 notes).

## Status

Accepted — **Personal Tasks M1–M6 COMPLETE** (2026-08-09). See
`docs/tasks-implementation-plan.md`, `docs/tasks-m5-qa-checklist.md`, and
`docs/tasks-m6-report.md`.
