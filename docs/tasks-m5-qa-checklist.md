# Personal Tasks M5 — Manual QA Checklist

> **Status:** Ready for operator smoke  
> **Date:** 2026-08-09  
> **Scope:** Docs-only closeout of Tasks M1–M4 (no code changes)  
> **Plan:** `docs/tasks-implementation-plan.md` · **ADR:** ADR-046  
> **Reports:** `docs/tasks-m1-report.md` … `docs/tasks-m4-report.md`  
> **Out of scope:** M6 Dashboard “today’s tasks” widget (separate future milestone)

Use two browsers/sessions where a step says “User A / User B.” Prefer one
staff role and one `EXTERNAL_USER` where noted. Mark each step Pass / Fail / N/A.

---

## Manual smoke checklist

### A. Create / edit / complete / cancel / delete (UI)

1. As any user with `tasks.self`, open `/tasks` from the **sidebar** (desktop)
   or the bottom-nav **More** sheet (mobile) — confirm «کارهای من» is visible
   and `/tasks` loads.  
2. **Desktop (md+):** quick-add a title → task appears; open «گزینه‌های بیشتر»
   → Dialog is **centered**; set description, due, reminder, priority,
   recurrence → save → list updates.  
3. **Mobile (&lt; md):** open create/edit → Dialog is a **bottom sheet** with
   drag handle; submit works; Escape / backdrop dismisses when not saving.  
4. Tap a row → edit Dialog opens with current values; change title → save →
   list shows the new title.  
5. Tap the checkbox on a PENDING task → optimistic DONE → task moves to
   «انجام‌شده / لغوشده».  
6. Edit a PENDING task → **لغو کار** → ConfirmDialog → status CANCELLED (no
   new child even if recurrence was DAILY).  
7. Edit a task → **حذف** → ConfirmDialog (destructive) → task disappears from
   the list permanently.

### B. Ownership isolation (critical)

8. User A creates a task; note its id (e.g. from network response or
   `?highlight=` after create/refresh).  
9. As User B, open `/tasks` → User A’s task **never** appears in any section.  
10. As User B, open `/tasks?highlight=<UserA_taskId>` → no foreign row content;
    highlight does not reveal another user’s task.  
11. As User B, `GET /api/tasks/<UserA_taskId>` (authenticated session) →
    **404** / `NOT_FOUND` (not 403 that would leak existence).  
12. As User B, attempt `PATCH` / `complete` / `cancel` / `DELETE` on User A’s
    id → same NOT_FOUND / fail-closed behavior.  
13. Repeat step 11–12 as **SUPER_ADMIN** User B → still **no** cross-user
    access (ADR-046 owner-only lock).

### C. EXTERNAL_USER access

14. Log in as `EXTERNAL_USER` → «کارهای من» appears in nav (More and/or
    sidebar).  
15. Create, edit, complete, and delete own tasks successfully.  
16. Confirm EXTERNAL_USER still **cannot** open messenger admin / finance
    admin (Tasks grant does not broaden other packs).

### D. Reminder cron (`TASK_REMINDER`)

17. Create a PENDING task with `reminderAt` a few minutes in the past (UI or
    `POST /api/tasks`).  
18. Call `POST /api/cron/tasks/remind` with header
    `Authorization: Bearer <CRON_SECRET>` → JSON shows `sent ≥ 1` for that
    task; `Task.reminderSentAt` is set.  
19. Confirm exactly one `Notification` with `eventKey=TASK_REMINDER` for the
    **owner only** (IN_APP row; EMAIL delivery PENDING/SENT or SKIPPED per
    prefs/flags — not SMS).  
20. Call the cron again → that task is **not** re-notified (`scanned` may be
    0 for it; notification count for that `entityId` stays 1).  
21. Call cron with missing/wrong bearer → **401** `UNAUTHORIZED`.

### E. DAILY recurrence

22. Create a task with recurrence = روزانه, with both `dueAt` and
    `reminderAt` set → complete via checkbox → exactly **one** new PENDING
    child appears; due/reminder are **+1 UTC day** (same clock time / gap
    preserved per M4 rules).  
23. Complete the **child** → a grandchild appears (chain continues).  
24. Create another DAILY task → **cancel** it → **no** child is created.  
25. Attempt to complete an already-DONE parent again (UI or API) → CONFLICT /
    no-op; child count for that parent stays 1.

### F. Notification preferences (TASKS category)

26. Open `/notifications/preferences` → confirm category **کارهای شخصی /
    TASKS** is listed alongside existing categories (TICKET, MESSENGER, …).  
27. Disable **EMAIL** for TASKS (leave IN_APP enabled) → create a due reminder
    task and run cron → owner gets IN_APP; EMAIL delivery is SKIPPED / absent
    for that emit.  
28. Re-enable EMAIL for TASKS → a new reminder task + cron produces EMAIL
    again (when user has email and EMAIL flag is on).

### G. `?highlight=` deep link

29. From a `TASK_REMINDER` notification (or manually), open
    `/tasks?highlight=<ownTaskId>` → page scrolls to that row and briefly
    highlights it (blueprint ring/background).  
30. Confirm highlight clears after a few seconds and does not break list
    interactions.

### H. Regression spot-checks

31. Notifications preferences page still lists **other** categories correctly
    (SYSTEM, TICKET, MESSENGER, PAYROLL, …) — TASKS is additive only.  
32. Spot-check RBAC: a role without unrelated admin keys still cannot open
    `/admin/financial` / `/admin/users`; `tasks.self` did not replace other
    packs.  
33. Messenger / tickets / payroll self pages still load for their usual roles.

---

## Sign-off

| Item | Value |
|------|--------|
| Operator | |
| Environment | |
| Date | |
| Overall | Pass / Fail |
| Failed steps | |
| Notes | |

---

## Related

- Plan: `docs/tasks-implementation-plan.md`
- ADR: `docs/architecture/ADR-046-tasks-bounded-context.md`
- Milestone reports: `docs/tasks-m1-report.md` … `docs/tasks-m4-report.md`
- Verify scripts: `scripts/verify-tasks-m1-ownership.ts`,
  `scripts/verify-tasks-m2-reminders.ts`,
  `scripts/verify-tasks-m4-recurrence.ts`
