# Personal Tasks M8 Report — Due chips, highlight undo, My Day strip

> **Date:** 2026-08-22  
> **Plan:** `docs/tasks-implementation-plan.md` · **ADR:** ADR-046 (amended, owner-only lock unchanged)

## Shipped

| Item | Detail |
|------|--------|
| Jalali chips | `امروز` / `فردا` / `این هفته` / `عقب‌افتاده` on `/tasks` (Iran week ends Friday local). Later dates keep `formatPersianDate`. |
| Highlight + undo | Reminder `?highlight=` scrolls + pulse (`prefers-reduced-motion` honored). Complete shows an 8s «بازگردانی» banner; `reopenTask` restores PENDING and deletes the just-spawned child (2-minute server window). |
| My Day strip | Dashboard widget splits overdue vs today, shows today’s progress bar, chips on items, «همه کارها» → `/tasks`. Query ownership stays in `lib/services/tasks/getMyDaySnapshot`. |

No schema change. Owner-only lock unchanged.

## Verify

`npx tsx scripts/verify-tasks-m8.ts` — due-chip kinds + undo/spawn-delete + window CONFLICT + cross-user NOT_FOUND.
