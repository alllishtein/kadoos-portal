# ADR-038 — Messenger Bounded Context

**Status:** Accepted  
**Date:** 2026-07-28  
**Scope:** Internal staff messenger (M1–M6); constraints for any follow-on  
**Plan:** `docs/features/messenger/messenger-implementation-plan.md`  
**Reports:** `docs/features/messenger/messenger-m2-report.md` … `docs/features/messenger/messenger-m5-report.md`,  
`docs/features/messenger/messenger-m6-qa-checklist.md`  
**Related:** ADR-002/004 (services + ACL), ADR-015 (blueprint UI), ADR-018/019
(Option A notifications), ADR-020 (channel noise), ADR-024 (org membership),
ADR-037 (permission keys)

## Context

Staff need a local Persian RTL chat surface between departments and ad-hoc
groups/channels: read/unread, delivered, online/last-seen, and room admin for
operations managers — without WebSocket, without SMS/email spam per message,
and without rewriting the completed CRM Admin module.

M1–M5 delivered schema, services, admin UI, end-user UI, `MESSAGE_RECEIVED`
in-app notifications, and best-effort department room sync from CRM Admin.
M6 is docs closeout (QA checklist + this ADR).

## Decision

### 1. Bounded context

Messenger is its own domain under `lib/services/messenger/`, with thin
`/api/messenger/**` routes, server actions where needed, and UI under
`app/(app)/messenger/**` (end-user) and `app/(app)/admin/messenger/**` (admin).
Components stay thin (ADR-003). Authorization uses permission keys
`messenger.read`, `messenger.send`, `messenger.manage_rooms`,
`messenger.manage_dept_rooms` (ADR-037), enforced in services (ADR-004).

### 2. Room kinds and post policy

| Kind | Origin | Default `postPolicy` |
|------|--------|----------------------|
| `DEPARTMENT` | One active room per `Department` via `ensureDepartmentChatRoom` | `ALL_MEMBERS` (locked) |
| `GROUP` | Admin-created | Typically `ALL_MEMBERS` |
| `CHANNEL` | Admin-created | May be `ADMINS_ONLY` (composer gated) |

`ADMINS_ONLY`: only `ChatRoomMember` with role `ADMIN` may send; UI shows a
read-only banner for others.

### 3. Membership rules

- **DEPARTMENT:** members = `Department.managerId` (ADMIN) ∪
  `DepartmentOperator` (MEMBER) ∪ omnipresence set (ADMIN).
- **GROUP / CHANNEL:** explicit member add/remove via admin APIs; duplicate
  membership is CONFLICT.
- Soft-deactivate rooms (`isActive=false`); DEPARTMENT rooms are not
  admin-deactivated like free-form groups.

### 4. Omnipresence invariant

Every active `OPERATIONS_MANAGER` and `SUPER_ADMIN` is an `ADMIN` member of
**every** room (including newly created GROUP/CHANNEL). Removal of these users
from a room is rejected (CONFLICT). Sync helpers re-upsert them.

### 5. Receipts and presence

- **Receipts:** `ChatMessageReceipt` per (message, recipient) with
  `deliveredAt` / `readAt`. Unread counts exclude self-authored messages.
  Clients mark read on thread load/poll (no WebSocket).
- **Presence:** `UserPresence` + heartbeat (~30s while `/messenger/**` is
  open). Online = status ONLINE and `lastSeenAt` within ~2 minutes; otherwise
  offline / last-seen text. Best-effort offline on unload is optional; timeout
  is authoritative.

### 6. Notifications

- Additive `NotificationEventKey.MESSAGE_RECEIVED` under category
  `NotificationCategory.MESSENGER`.
- **IN_APP only** in v1 (ADR-020 / low-noise preference). No SMS/EMAIL for chat
  without a new ADR.
- Emit via `safeEmitNotification` **after** `sendMessage` transaction commits
  (Option A). Recipients = room members excluding author. Preference matrix
  includes `MESSENGER`.

### 7. CRM Admin sync boundary

CRM Admin (ADR-024) remains a **frozen** completed module. Messenger adds only
**post-commit, best-effort, non-blocking** calls to
`ensureDepartmentChatRoomBestEffort(departmentId)` after:

- operator assign / remove,
- department create,
- department update when `managerId` changes.

A messenger sync failure must **never** fail or roll back CRM Admin mutations.
One-time backfill (`syncAllDepartmentChatRooms` / ops script) is manual and not
wired to request paths.

### 8. Transport and non-goals (v1)

- Polling only (inbox focus refresh; thread ~5–10s while focused).
- No WebSocket/SSE, no E2E encryption, no message edit/delete, no EXTERNAL_USER
  access, no search adapter for messages, no per-message audit dual-write.

## Consequences

**Positive**

- Clear ownership of chat ACL and data separate from tickets/ops.
- CRM Admin behavior preserved; sync is additive and fail-open.
- Users can mute chat via MESSENGER preferences without touching other
  categories.

**Negative / cost**

- Polling latency and presence timeout (~2 min) instead of realtime.
- Omnipresence increases member lists on every room.
- Local `prisma migrate dev` shadow-DB P3006 remains an environment follow-up
  (documented in the implementation plan); M2/M5 used `db push` locally while
  committing migration SQL for deploy.

## Status

Accepted — **Messenger M1–M6 COMPLETE** (2026-07-28), pending stakeholder
review of this ADR. See `docs/features/messenger/messenger-implementation-plan.md` and
`docs/features/messenger/messenger-m6-qa-checklist.md`.
