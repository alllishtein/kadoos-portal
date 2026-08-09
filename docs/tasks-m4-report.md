# Personal Tasks M4 Report — DAILY Recurrence

> **Status:** Complete  
> **Date:** 2026-08-09  
> **Scope:** Spawn next PENDING occurrence on `completeTask` when `recurrence === DAILY`  
> **Constraint:** M5 (QA/docs closeout) and M6 (dashboard widget) **not started**  
> **Plan:** `docs/tasks-implementation-plan.md`

---

## 1. Architecture

| Piece | Behavior |
|-------|----------|
| Trigger | `completeTask` only — never `cancelTask` |
| Transaction | Mark DONE + optional child `create` in one `$transaction` |
| Child fields | Copy `title`, `description`, `priority`, `recurrence`, `userId`; `parentTaskId` = completed id; `status=PENDING`; `reminderSentAt=null` |
| Reminder cron | Unchanged (M2) — child rows match the existing due-reminder query |

### 1.1 Date-offset rule (UTC)

DB stores UTC; Jalali is display-only (`formatPersianDate`). Offset uses
`Date#setUTCDate` (+1 day), preserving clock time on the UTC timeline.

| Source | Child |
|--------|-------|
| `dueAt` set | `dueAt + 1 UTC day` |
| `dueAt` null | `dueAt` stays null (undated DAILY still spawns) |
| `reminderAt` + `dueAt` both set | Keep ms gap: `newReminder = newDue + (reminder − due)` (= `reminder + 1 UTC day` when due also shifts) |
| `reminderAt` set, `dueAt` null | `reminderAt + 1 UTC day` |
| `reminderAt` null | stays null |

No new date library — local helper `addUtcDays` in `complete.ts`.

### 1.2 Idempotency

1. Pre-check: if task is not `PENDING` → `CONFLICT` (no write, no spawn).
2. `updateMany` where `{ id, userId, status: "PENDING" }` — concurrent/second
   complete gets `count === 0` → `NOT_FOUND` / no create.
3. Child `create` runs only after a successful PENDING→DONE flip in the same TX.

### 1.3 Cancel path

`cancelTask` only sets `CANCELLED` — **no** recurrence spawn (verified; unchanged).

### 1.4 M3 form recurrence field

Already wired: `TaskForm` → `formToPayload.recurrence` →
`createTaskAction` / `updateTaskAction` → service. No UI fix required for M4.

---

## 2. Files added / modified

### Added

- `scripts/verify-tasks-m4-recurrence.ts`
- `docs/tasks-m4-report.md`

### Modified

- `lib/services/tasks/complete.ts` — DAILY spawn in TX + date helpers
- `docs/canon/progress.md`
- `docs/tasks-implementation-plan.md`

---

## 3. Verification

| Check | Result |
|-------|--------|
| `npx tsx scripts/verify-tasks-m4-recurrence.ts` | Pass — child + grandchild chain; re-complete parent → CONFLICT + still 1 child; undated DAILY spawn |
| `npx tsc --noEmit` | Pass |
| Scoped eslint (`complete.ts`, verify script) | Pass |
| `npm run build` | Pass |

### Manual UI check

1. Create/edit task with recurrence = روزانه and a due/reminder.
2. Complete via checkbox → new PENDING row appears (+1 day dates).
3. Cancel a DAILY task → no new row.

---

## 4. Explicit non-goals (M4)

- Weekly/monthly/custom recurrence
- Dashboard today’s-tasks widget (M6)
- M5 QA checklist / ADR-046
- Reminder cron changes

---

## 5. STOP — M5 not started

Next planned milestone is **M5** (manual QA + docs closeout). **M6** dashboard
widget stays after that — do not start either here.
