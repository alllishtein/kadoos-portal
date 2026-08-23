# Team Tasks — Implementation Plan

> **Status:** Stage 1–4 COMPLETE (2026-08-22)  

> **ADR:** ADR-047 — `docs/architecture/ADR-047-team-tasks-bounded-context.md`  
> **Does not change:** ADR-046 personal owner-only lock

## Stage 1 shipped

| Piece | Location |
|-------|----------|
| Schema | `TeamTask` + checklist / comment / file; additive migration `20260822170000_team_tasks_m1_foundation` |
| Permissions | `tasks.team.read` (staff), `tasks.team.assign` (CEO/SA company-wide). Dept scope = `Department.managerId` |
| Site feature | `team_tasks` → `/api/team-tasks/**` only; `/tasks` stays ungated |
| Services | `lib/services/team-tasks/` |
| API | `/api/team-tasks`, assignees, `[id]`, complete/reopen/cancel/snooze, checklist, comments, files |
| Notify | `TEAM_TASK_*` under category `TEAM_TASKS`; cron `POST /api/cron/tasks/remind` also scans team |
| Verify | `npx tsx scripts/verify-team-tasks-m1.ts` |

## Locked product (Stage 0)

- Staff-only board (no EXTERNAL_USER / collaborating engineer).
- Assignee: complete/reopen, checklist, snooze, comment, file.
- Manager/CEO/SA: field edit, reassign, cancel, delete.
- Dept manager can edit CEO-assigned work in their department.
- No dashboard widget in v1. UI will be `/tasks` tabs (Stage 2).

## Stage 2 shipped

Tabs شخصی / تیمی on `/tasks`. Team tab hidden when `team_tasks` is off, or
the actor is an external portal role, or they lack `tasks.team.read`.
Filters: همه / ارجاع‌شده به من / من ارجاع دادم. Create/reassign only when
the actor can assign and has eligible staff. Comments + files in the
task dialog. No dashboard widget.

After deploy: `npx tsx scripts/seed-system-approles.ts` and
`npx tsx scripts/sync-notification-templates.ts`.

## Stage 3 — Live verification · ✅ (2026-08-22)

`npx tsx scripts/live-verify-team-tasks.ts` against local Postgres
(`localhost:5433`, `kadoos_portal`) + `npm run dev` on `:3000`.
Migration `20260822170000_team_tasks_m1_foundation` was already in
`_prisma_migrations`. Scratch CEO / dept-manager / staff / outsider /
EXTERNAL_USER + dept were created, exercised, then deleted.

| Check | Observed |
|-------|----------|
| CEO `GET /api/team-tasks` | HTTP 200 |
| CEO create WEEKLY + past `reminderAt` | HTTP 201; `departmentId` stamped to manager's dept |
| Other staff GET | HTTP 200 |
| Other staff PATCH title | HTTP 403 |
| Dept manager PATCH CEO-assigned task | HTTP 200; title `TT3 mgr edited` |
| Assignee complete | HTTP 200; WEEKLY child spawned, same assignee |
| Assignee comment | HTTP 201 |
| Assignee PDF upload + peer download | HTTP 201 / 200; **11 bytes** |
| Assignee snooze `HOUR` | HTTP 200 |
| Assignee cancel | HTTP 403 |
| EXTERNAL_USER list | HTTP 403 |
| CEO `/tasks?tab=team` HTML | contains «تیمی» + «ارجاع‌شده به من» |
| EXTERNAL_USER `/tasks?tab=team` HTML | no team-board copy |
| `dispatchDueTeamTaskReminders` ×2 | first `sent=1`, second `sent=0`, `TEAM_TASK_REMINDER` count **1** |
| `POST /api/cron/tasks/remind` | HTTP 200; `team.sent=0` (already sent) |
| `team_tasks` flag off (wait 6s) | CEO list HTTP **403** `FEATURE_DISABLED` |

Local-dev compile slowness is **not** a Team Tasks defect — see
`docs/ops/local-dev-turbopack-first-compile.md`. The live script uses Node
`http` (15-minute timeout) and deletes the scratch upload blob in
`finally`.

## Stage 4 — Docs closeout · ✅ (2026-08-22)

Canon / ADR index / usage / handoff updated. After **production** deploy:
`npx tsx scripts/seed-system-approles.ts` and
`npx tsx scripts/sync-notification-templates.ts` (or the existing
`deploy/seed-rbac-features.sh` path). Host cron already hits
`POST /api/cron/tasks/remind` — that route now returns `{ personal, team }`.

Verify (2026-08-23 closeout): `npx tsc --noEmit` pass · scoped eslint
pass · `npm run build` pass (jose Edge warnings only, pre-existing) ·
`npx tsx scripts/verify-team-tasks-m1.ts` pass · live two-role re-run
pass (CEO list 200 / EXTERNAL_USER 403 / HTML tab gate).
