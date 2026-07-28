# Messenger M5 Report — Notifications & CRM Sync Hooks

> **Status:** Complete  
> **Date:** 2026-07-27  
> **Scope:** `MESSAGE_RECEIVED` in-app notification + additive CRM Admin → department chat room sync — no M6 QA checklist  
> **Constraint:** M6 not started

---

## 1. Architecture

M5 wires messenger into two existing platform seams without changing CRM Admin behavior:

| Piece | Mechanism |
|-------|-----------|
| **Part A — Notify** | `notifyMessageReceived` → `safeEmitNotification` (Option A, ADR-018/019) after `sendMessage` TX commits |
| **Category** | New `NotificationCategory.MESSENGER` — no existing category fit for user preference control (see §1.1) |
| **Channels** | `IN_APP` only (catalog `extraChannels: []`, emit passes `channels: ["IN_APP"]`) |
| **Part B — Sync** | Post-commit `ensureDepartmentChatRoomBestEffort(departmentId)` from CRM Admin mutations |
| **Backfill** | `syncAllDepartmentChatRooms()` + `scripts/sync-department-chat-rooms.ts` (manual ops, not auto-run) |

### 1.1 Why `MESSENGER` category (not reuse)

| Existing category | Why not reused |
|-------------------|----------------|
| `SYSTEM` | Reserved for platform/CMS events (`WEBSITE_CONTENT_PUBLISHED`) |
| `OPERATIONS` | Field missions / site visits — different product surface |
| `TICKET` | Ticket workflow — semantically distinct from chat rooms |

Chat volume warrants its own preference matrix row (`PREFERENCE_CATEGORIES` + FA label).

---

## 2. Schema (additive)

**Migration:** `prisma/migrations/20260727160000_messenger_m5_notifications/`

| Enum value | Purpose |
|------------|---------|
| `NotificationCategory.MESSENGER` | User preference grouping |
| `NotificationEventKey.MESSAGE_RECEIVED` | In-app emit on new chat message |

**Local apply note:** `prisma migrate dev` failed with the same shadow-DB error as M2 (`P3006` on legacy migration `20260716155953_notifications_n1`). Applied via `npx prisma db push` + `npx prisma generate` instead. Migration SQL is committed for CI/prod `migrate deploy`.

---

## 3. Files added

- `prisma/migrations/20260727160000_messenger_m5_notifications/migration.sql`
- `lib/services/messenger/notify.ts`
- `scripts/sync-department-chat-rooms.ts`
- `docs/features/messenger/messenger-m5-report.md`

---

## 4. Files modified

### Notifications

- `prisma/schema.prisma` — `MESSENGER` category + `MESSAGE_RECEIVED` event key
- `lib/constants/notifications.ts` — FA labels; `MESSENGER` in `PREFERENCE_CATEGORIES`
- `lib/services/notifications/catalog.ts` — `MESSAGE_RECEIVED` catalog entry
- `lib/services/messenger/messages/send.ts` — wrap create in `$transaction`; call `notifyMessageReceived` after commit

### Messenger sync helpers

- `lib/services/messenger/rooms/sync-department.ts` — `ensureDepartmentChatRoomBestEffort`, `syncAllDepartmentChatRooms`

### CRM Admin (additive only — frozen module)

Each change is a **single post-commit call** after the existing `$transaction` returns. No validation, permission, or UI changes.

| File | Function | Additive change |
|------|----------|-----------------|
| `lib/services/crm-admin/operators/assign.ts` | `assignDepartmentOperator` | After successful `departmentOperator.create` TX → `ensureDepartmentChatRoomBestEffort(departmentId)` |
| `lib/services/crm-admin/operators/unassign.ts` | `removeDepartmentOperator` | After successful `departmentOperator.delete` TX → `ensureDepartmentChatRoomBestEffort(departmentId)` |
| `lib/services/crm-admin/departments/create.ts` | `createDepartment` | After department create TX → `ensureDepartmentChatRoomBestEffort(department.id)` |
| `lib/services/crm-admin/departments/update.ts` | `updateDepartment` | When `data.managerId !== undefined`, after update TX → `ensureDepartmentChatRoomBestEffort(id)` |

`ensureDepartmentChatRoomBestEffort` is fire-and-forget (`void` + `catch` log) — messenger sync failure never rolls back or rejects CRM Admin mutations.

### Docs

- `docs/canon/progress.md`
- `docs/features/messenger/messenger-implementation-plan.md`

---

## 5. Verification

| Check | Result |
|-------|--------|
| `prisma migrate dev` | **Failed** (shadow DB P3006 — same as M2) |
| `npx prisma db push` | Pass |
| `npx prisma generate` | Pass |
| `npx tsc --noEmit` | Pass |
| Scoped `eslint` (notify, send, sync, CRM hooks, catalog, constants, script) | Pass |

---

## 6. Explicit non-goals (M5)

- SMS / EMAIL for chat messages
- WebSocket / push delivery
- Auto-run department backfill on deploy or request
- CRM Admin UI / validation / permission changes
- Manual QA checklist (`docs/messenger-m6` scope)
- ADR-038

---

## Stop

Messenger **M5** is complete. **Do not begin M6.**
