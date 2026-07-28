# Messenger M4 Report — End-User Chat UI

> **Status:** Complete  
> **Date:** 2026-07-27  
> **Scope:** Inbox + thread pages, client polling, presence strip, sidebar unread badge — no notifications or CRM sync  
> **Constraint:** No schema migration; M5 not started

---

## 1. Architecture

M4 delivers the **staff-facing messenger UI** on top of M1–M2 services and M3 admin room management. Client components are thin: they call existing HTTP APIs only; ACL and business rules remain in services.

| Capability | Mechanism |
|------------|-----------|
| Inbox | `listInboxForActor` — rooms with last-message preview, per-room unread, sorted by activity |
| Thread | `getThreadRoomForActor` + `listMessages` + `listRoomParticipantsForActor` |
| Post policy | `canPost` from thread service; composer hidden when `ADMINS_ONLY` and actor is not ADMIN |
| Polling | Thread: messages + presence every 8s while tab visible (Page Visibility API) |
| Read cursor | `markRead` on initial render and after each poll that returns messages (up to latest id) |
| Presence | Member strip via `getPresenceBatch`; layout heartbeat every 30s under `/messenger/**` |
| Nav badge | `getUnreadCount` via `MessengerUnreadBadge` — refresh on route change + window focus (mirrors notification bell) |

### Thin read helpers added (flagged — missing for inbox/thread UX)

- `lib/services/messenger/rooms/inbox.ts` — `listInboxForActor`
- `lib/services/messenger/rooms/thread.ts` — `getThreadRoomForActor` (includes `canPost`)
- `lib/services/messenger/rooms/members.ts` — `listRoomParticipantsForActor` (member ACL, not admin)
- `lib/services/messenger/request-cache.ts` — `getMessengerUnreadCountForRequest`

---

## 2. Files added

### Services

- `lib/services/messenger/rooms/inbox.ts`
- `lib/services/messenger/rooms/thread.ts`
- `lib/services/messenger/request-cache.ts`

### API routes

- `GET /api/messenger/inbox`
- `GET /api/messenger/unread-count`
- `GET /api/messenger/rooms/[id]/participants`

### End-user pages

- `app/(app)/messenger/layout.tsx` — wraps `MessengerHeartbeat`
- `app/(app)/messenger/page.tsx` — inbox (RSC)
- `app/(app)/messenger/[roomId]/page.tsx` — thread (RSC)

### End-user components

- `components/messenger/messenger-inbox-list.tsx`
- `components/messenger/messenger-thread.tsx`
- `components/messenger/messenger-composer.tsx`
- `components/messenger/messenger-presence-badge.tsx`
- `components/messenger/messenger-unread-badge.tsx`
- `components/messenger/messenger-heartbeat.tsx`

### Docs

- `docs/features/messenger/messenger-m4-report.md`

---

## 3. Files modified

- `lib/services/messenger/rooms/members.ts` — `listRoomParticipantsForActor`
- `lib/constants/app-nav.ts` — end-user `MSG-01` (`/messenger`, `messenger.read`)
- `app/(app)/layout.tsx` — server-side messenger unread count for sidebar
- `components/layout/app-sidebar.tsx` — `MessengerUnreadBadge` on messenger nav link
- `docs/canon/progress.md`
- `docs/features/messenger/messenger-implementation-plan.md`

---

## 4. Verification

| Check | Result |
|-------|--------|
| New Prisma migration | **None** (not required) |
| `npx tsc --noEmit` | Pass |
| Scoped `eslint` (messenger pages, end-user components, APIs, inbox/thread services, layout/sidebar) | Pass |

---

## 5. Explicit non-goals (M4)

- `MESSAGE_RECEIVED` in-app notifications (M5)
- CRM admin `ensureDepartmentChatRoom` sync hooks (M5)
- WebSocket / SSE realtime transport
- `setOffline` on unload (relies on presence timeout; heartbeat stops on unmount)
- Message edit/delete
- Global search adapter for messages
- Manual QA checklist (M6)

---

## Stop

Messenger **M4** is complete. **Do not begin M5.**
