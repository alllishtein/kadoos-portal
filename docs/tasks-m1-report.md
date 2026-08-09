# Personal Tasks M1 Report — Schema, RBAC, Core Services, Thin API

> **Status:** Complete  
> **Date:** 2026-08-08  
> **Scope:** Additive `Task` schema, universal `tasks.self`, owner-scoped services, thin HTTP APIs — **no UI**  
> **Constraint:** M2+ (reminder cron, notifications, UI, recurrence spawn, dashboard widget) **not started**  
> **Plan:** `docs/tasks-implementation-plan.md` (locked decisions L1–L3)

---

## 1. Architecture

New bounded context `lib/services/tasks/`. Every read/write filters by
`userId: actor.id`. Cross-user access returns **NOT_FOUND** (not FORBIDDEN) to
avoid leaking task existence — including when the actor is `SUPER_ADMIN`.

| Capability | Mechanism |
|------------|-----------|
| ACL gate | `assertTasksAccess` → `tasks.self` |
| Ownership | Always `where: { userId: actor.id }` on list/get; mutations re-check then `updateMany`/`deleteMany` with `userId` |
| Create owner | `userId: actor.id` server-side only; zod `.strict()` rejects unknown body keys (including `userId`) |
| Complete / cancel | PENDING only → DONE (+ `completedAt`) / CANCELLED; no M4 recurrence spawn yet |
| Delete | Hard delete (plan preference for personal todos) |

---

## 2. Schema (additive)

**Migration:** `prisma/migrations/20260808180000_tasks_m1_foundation/`

| Enum / model | Purpose |
|--------------|---------|
| `TaskStatus` | `PENDING` \| `DONE` \| `CANCELLED` |
| `TaskPriority` | `LOW` \| `NORMAL` \| `HIGH` |
| `TaskRecurrence` | `NONE` \| `DAILY` (column only in M1; spawn logic is M4) |
| `Task` | Owner-scoped personal task; `parentTaskId` self-FK `onDelete: SetNull` |

**Indexes:** `[userId, status]`, `[userId, dueAt]`, `[reminderAt]`, `[parentTaskId]`.

`migrate deploy` applied cleanly locally (no shadow-DB / `db push` workaround needed for this migration).

---

## 3. Files added / modified

### Added

- `prisma/migrations/20260808180000_tasks_m1_foundation/migration.sql`
- `lib/services/tasks/{errors,permissions,queries,create,update,complete,cancel,delete,index}.ts`
- `lib/validations/tasks.ts`
- `lib/api/tasks.ts`
- `app/api/tasks/route.ts`
- `app/api/tasks/[id]/route.ts`
- `app/api/tasks/[id]/complete/route.ts`
- `app/api/tasks/[id]/cancel/route.ts`
- `scripts/verify-tasks-m1-ownership.ts`
- `docs/tasks-m1-report.md`

### Modified

- `prisma/schema.prisma` — Task enums/model + `User.tasks`
- `lib/auth/permissions/catalog.ts` — `tasks.self` + group `tasks`
- `lib/auth/permissions/legacy-map.ts` — `tasks.self` on **every** role pack (via `PORTAL_BASE` + explicit staff packs; SUPER_ADMIN via `ALL_PERMISSION_KEYS`)
- `lib/services/site-features/index.ts` — always-allow `tasks.self` in feature intersection (same pattern as `search.global`)
- `docs/canon/progress.md`
- `docs/tasks-implementation-plan.md` — M1 status

---

## 4. API surface (M1)

| Method | Route | Service |
|--------|-------|---------|
| `GET` | `/api/tasks` | `listMyTasks` |
| `POST` | `/api/tasks` | `createTask` |
| `GET` | `/api/tasks/[id]` | `getMyTask` |
| `PATCH` | `/api/tasks/[id]` | `updateTask` |
| `DELETE` | `/api/tasks/[id]` | `deleteTask` |
| `POST` | `/api/tasks/[id]/complete` | `completeTask` |
| `POST` | `/api/tasks/[id]/cancel` | `cancelTask` |

All responses: `Cache-Control: private, no-store`. Actor always from session
(`requireTasksApiActor`) — never from body/query.

---

## 5. RBAC notes

- Locked L1: `EXTERNAL_USER` included; every authenticated role gets `tasks.self`.
- Site-feature intersection would otherwise strip unmapped keys — `tasks.self` is
  **always allowed** (personal productivity, not a toggleable ERP module).
- Re-seed system AppRoles after deploy (`npx tsx scripts/seed-system-approles.ts`
  or project equivalent) so DB `AppRolePermission` rows pick up the new key for
  users with `appRoleId` set.

---

## 6. Verification

| Check | Result |
|-------|--------|
| `npx prisma migrate deploy` | Pass — `20260808180000_tasks_m1_foundation` applied |
| `npx prisma generate` | **EPERM** rename of `query_engine-windows.dll.node` (dev process lock). Types for `Task` / enums already present in `.prisma/client`; `tsc` green. Re-run generate after stopping the lock holder if needed. |
| `npx tsc --noEmit` | Pass |
| Scoped eslint (tasks + catalog + legacy-map + site-features + API) | Pass |
| `npx tsx scripts/verify-tasks-m1-ownership.ts` | **Pass** — every Role has `tasks.self`; `listMyTasks` never returns another user’s row; `getMyTask` → NOT_FOUND for other user’s id (including SUPER_ADMIN actor) |

### Ownership invariant (explicit)

Traced and live-tested:

1. `listMyTasks` builds `where: { userId: actor.id, ...filters }` only.
2. `getMyTask` uses `findFirst({ where: { id, userId: actor.id } })` and throws
   `TasksServiceError("…", "NOT_FOUND")` when missing — **no** separate
   existence check that could return FORBIDDEN for foreign ids.
3. Mutations call `getMyTask` then `updateMany`/`deleteMany` with
   `{ id, userId: actor.id }` so the write itself cannot touch another user’s row.

---

## 7. Explicit non-goals (M1)

- Reminder cron / `TASK_REMINDER` / notifications catalog (M2)
- UI / mobile entry (M3–M4)
- DAILY recurrence auto-spawn (M4) — `TODO(M4)` left in `completeTask`
- Dashboard today’s-tasks widget (M6)
- ADR-046 file (still deferred per plan; not authored in this milestone)
- Soft-delete, attachments, assignment, admin oversight

---

## 8. STOP — M2 not started

Do not implement reminder dispatch or notification wiring until M2 is approved.
