# Personal Tasks M7 Report — Recurrence + Checklist + Snooze

> **Date:** 2026-08-22  
> **Plan:** `docs/tasks-implementation-plan.md` · **ADR:** ADR-046 (amended, owner-only lock unchanged)

## Shipped

| Item | Detail |
|------|--------|
| Recurrence | `WEEKLY` (+7d UTC), `MONTHLY` (+1 month, clamp), `WEEKDAYS` (Sat–Thu, skip Friday UTC) |
| Spawn | Same `completeTask` TX as DAILY; copies checklist titles unchecked |
| Checklist | `TaskChecklistItem` max 20; owner via parent Task; list toggle + form replace |
| Snooze | `HOUR` / `TOMORROW` / `CUSTOM`; sets `reminderAt`, clears `reminderSentAt` |

## Verify

`npx tsx scripts/verify-tasks-m7.ts` — unit date math + DB smoke (weekly/weekday/monthly spawn, checklist copy, snooze, cross-user NOT_FOUND).

## Migration

`prisma/migrations/20260822160000_tasks_m7_recurrence_checklist_snooze`
