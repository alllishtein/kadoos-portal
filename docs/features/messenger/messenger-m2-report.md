# Messenger M2 Report — Receipts & Presence

> **Status:** Complete  
> **Date:** 2026-07-27  
> **Scope:** Message delivery/read receipts, unread counting, user presence (online/offline/last seen), thin HTTP APIs — no UI  
> **Constraint:** M1 services unchanged except additive schema; M3+ not started

---

## 1. Architecture

M2 adds per-recipient receipt rows and a lightweight presence store on top of the M1 messenger bounded context (`lib/services/messenger/`).

| Capability | Mechanism |
|------------|-----------|
| Delivered | `ChatMessageReceipt.deliveredAt` upserted explicitly via `markDelivered` |
| Read | `ChatMessageReceipt.readAt` upserted via `markRead` (implies delivered) |
| Unread count | Service-only `getUnreadCount` — no receipt row or `readAt IS NULL` on others' messages in member rooms |
| Online / last seen | `UserPresence` + `heartbeat`; derived ONLINE when `status=ONLINE` and `lastSeenAt` within 2 minutes |
| ACL | Existing `messenger.read` + room membership for read/deliver; heartbeat/presence batch gated by `messenger.read` |

`GET /api/messenger/rooms/[id]/messages` does **not** auto-call `markDelivered` (deferred to M3 UI).

---

## 2. Schema (additive)

**Migration:** `prisma/migrations/20260727140000_messenger_m2_receipts_presence/`

| Model / enum | Purpose |
|--------------|---------|
| `UserPresenceStatus` | `ONLINE` \| `OFFLINE` |
| `ChatMessageReceipt` | Composite PK `(messageId, userId)`; `deliveredAt?`, `readAt?` |
| `UserPresence` | PK `userId`; `status`, `lastSeenAt`, `updatedAt` |

---

## 3. Files added / modified

### Added

- `prisma/migrations/20260727140000_messenger_m2_receipts_presence/migration.sql`
- `lib/services/messenger/messages/receipts.ts`
- `lib/services/messenger/presence.ts`
- `app/api/messenger/rooms/[id]/read/route.ts`
- `app/api/messenger/presence/heartbeat/route.ts`
- `app/api/messenger/presence/route.ts`
- `docs/features/messenger/messenger-m2-report.md`

### Modified

- `prisma/schema.prisma` — M2 models + `User` relations
- `lib/validations/messenger.ts` — `markReadSchema`
- `lib/services/messenger/messages/list.ts` — comment: no auto-deliver on GET
- `docs/canon/progress.md`
- `docs/features/messenger/messenger-implementation-plan.md`

---

## 4. API surface (M2)

| Method | Route | Body / query | Service |
|--------|-------|--------------|---------|
| `POST` | `/api/messenger/rooms/[id]/read` | `{ upToMessageId }` | `markRead` then `markDelivered` |
| `POST` | `/api/messenger/presence/heartbeat` | — | `heartbeat` |
| `GET` | `/api/messenger/presence` | `userIds=a,b,c` (max 50) | `getPresenceBatch` |

All responses: `Cache-Control: private, no-store`.

---

## 5. Unread semantics (documented in code)

A message counts as **unread** for an actor when:

1. It is in a room where the actor is a member,
2. `authorId !== actor.id`, and
3. There is **no** `ChatMessageReceipt` for `(messageId, actorId)`, **or** `readAt` is still `null`.

---

## 6. Verification

| Check | Result |
|-------|--------|
| `npx prisma generate` | Pass |
| `npx prisma migrate dev` | **Failed** — shadow DB error on legacy migration `20260716155953_notifications_n1`; local DB also lacks `_prisma_migrations` (P3005 on `migrate deploy`) |
| `npx prisma db push` | **Pass** — local schema synced (M1 + M2 tables present) |
| `npx tsc --noEmit` | Pass |
| Scoped `eslint` on `lib/services/messenger`, `lib/api/messenger.ts`, `app/api/messenger` | Pass |

**Ops note:** For environments maintained via `db push`, baseline with `prisma migrate resolve` before relying on `migrate deploy`. Fresh installs should use `migrate deploy` once migration history is clean.

---

## 7. Explicit non-goals (M2)

- Messenger inbox / thread UI (M4)
- Room admin UI (M3)
- `MESSAGE_RECEIVED` notifications (M5)
- CRM admin `ensureDepartmentChatRoom` hooks (M5)
- Auto `markDelivered` on message list GET
- `setOffline` HTTP endpoint (service only, for future `beforeunload` client)
- Public unread-count API (service `getUnreadCount` only)
- ADR-038 file

---

## Stop

Messenger **M2** is complete. **Do not begin M3.**
