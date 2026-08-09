# Personal Tasks M2 Report — Reminders & Notifications

> **Status:** Complete  
> **Date:** 2026-08-09  
> **Scope:** `TASK_REMINDER` catalog + owner-only emit + cron remind dispatch — **no UI**  
> **Constraint:** M3+ (UI, recurrence, dashboard widget) **not started**  
> **Plan:** `docs/tasks-implementation-plan.md` (locked L2: IN_APP + EMAIL, no SMS)

---

## 1. Architecture

| Piece | Mechanism |
|-------|-----------|
| Event | `NotificationEventKey.TASK_REMINDER` |
| Category | **New** `NotificationCategory.TASKS` (see §1.1) |
| Channels | Catalog defaults **IN_APP + EMAIL**; emit passes the same; **no SMS** |
| Preferences | `TASKS` added to `PREFERENCE_CATEGORIES` — existing preference UI/API; no Tasks-specific opt-out |
| Emit | `notifyTaskReminder` → awaited `emitNotification` (Option A). Recipient = `task.userId` only |
| Cron | `POST /api/cron/tasks/remind` — same `CRON_SECRET` bearer pattern as notifications/dispatch |
| Batch | Sequential loop; batch size from `getDispatchBatchSize` (default 25 / `DISPATCH_BATCH_SIZE`) |
| Idempotency | Claim `reminderSentAt` before emit; clear stamp if emit throws; second cron tick skips claimed rows |

### 1.1 Why `TASKS` category (not reuse)

| Existing category | Why not reused |
|-------------------|----------------|
| `SYSTEM` | Platform/CMS (`WEBSITE_CONTENT_PUBLISHED`, `SYSTEM_TEST`) — opting out would mute unrelated system mail |
| `MESSENGER` | Chat volume / chat prefs — different product surface |
| `TICKET` / `OPERATIONS` / `PAYROLL` / `FINANCE` / `RECRUITMENT` | Domain ERP workflows — not personal productivity |

Same reasoning Messenger M5 used when adding `MESSENGER`: personal reminders need their own preference matrix row.

### 1.2 Manual admin trigger

**Deferred.** Admin `POST /api/admin/notifications/dispatch` only runs the **delivery** queue (`processDispatchBatch`), not domain reminder scans. A Tasks-specific SUPER_ADMIN trigger would need a new route/UI beyond trivial reuse — skipped for M2 (ops use cron + `CRON_SECRET`).

---

## 2. Schema (additive)

**Migration:** `prisma/migrations/20260809120000_tasks_m2_task_reminder/`

| Enum value | Purpose |
|------------|---------|
| `NotificationCategory.TASKS` | Preference grouping for personal task reminders |
| `NotificationEventKey.TASK_REMINDER` | Reminder emit key |

`migrate deploy` + `prisma generate` applied cleanly (exit 0).

---

## 3. Files added / modified

### Added

- `prisma/migrations/20260809120000_tasks_m2_task_reminder/migration.sql`
- `lib/services/tasks/notify.ts`
- `lib/services/tasks/reminders.ts`
- `app/api/cron/tasks/remind/route.ts`
- `scripts/verify-tasks-m2-reminders.ts`
- `docs/tasks-m2-report.md`

### Modified

- `prisma/schema.prisma` — `TASKS` + `TASK_REMINDER`
- `lib/services/notifications/catalog.ts` — catalog entry
- `lib/constants/notifications.ts` — FA labels + `PREFERENCE_CATEGORIES`
- `lib/services/tasks/index.ts` — re-exports
- `docs/canon/progress.md`
- `docs/tasks-implementation-plan.md` — M2 status

---

## 4. API / service surface

| Method | Route | Auth | Service |
|--------|-------|------|---------|
| `POST` | `/api/cron/tasks/remind` | `Authorization: Bearer ${CRON_SECRET}` | `dispatchDueTaskReminders` |

Optional JSON body: `{ "batchSize": number }` (1–500).

Response shape: `{ scanned, sent, failed, skipped, durationMs }`.

**Href in notification:** `/tasks?highlight={taskId}` (planned M3 list deep-link).

**Jalali label:** `formatPersianDate` from `lib/utils/persian-date.ts` for `dueAtLabel` (or `بدون مهلت` when null).

---

## 5. Verification

| Check | Result |
|-------|--------|
| `npx prisma migrate deploy` | Pass |
| `npx prisma generate` | Pass (exit 0, no EPERM) |
| `npx tsc --noEmit` | Pass |
| Scoped eslint | Pass |
| `npx tsx scripts/verify-tasks-m2-reminders.ts` | Pass — first dispatch `sent: 1`, second `scanned: 0`, exactly one `TASK_REMINDER` row for owner |

### Manual test recipe (ops)

1. Create a PENDING task via `POST /api/tasks` with `reminderAt` in the past (ISO datetime).
2. `POST /api/cron/tasks/remind` with header `Authorization: Bearer <CRON_SECRET>`.
3. Confirm `Task.reminderSentAt` is set and one `Notification` (`eventKey=TASK_REMINDER`) exists for **that user only**.
4. Call the cron again — no second notification for the same task; `scanned` should be 0 for that row.
5. Invalid/missing bearer → `401 UNAUTHORIZED`.

---

## 6. Explicit non-goals (M2)

- UI / mobile entry (M3–M4)
- DAILY recurrence auto-spawn (M4)
- Dashboard today’s-tasks widget (M6)
- SMS for reminders
- SUPER_ADMIN manual remind-trigger UI
- ADR-046 (still deferred)

---

## 7. STOP — M3 not started

Do not implement Tasks UI until M3 is approved.
