# Messenger Module — Implementation Plan

> **Status:** M1–M6 COMPLETE (2026-07-28)  
> **Bounded context:** `lib/services/messenger/`  
> **Companion ADR:** ADR-038 Accepted —
> `docs/architecture/ADR-038-messenger-bounded-context.md`  
> **QA checklist:** `docs/features/messenger/messenger-m6-qa-checklist.md`

---

## 1. Product summary (from stakeholder)

| # | Requirement | Design mapping |
|---|-------------|----------------|
| 1 | Har department chatroom-e khodesh; ozv-ha dastresi daran | Auto `DEPARTMENT` room per active `Department`; members = `managerId` + `DepartmentOperator` rows (synced on org changes) |
| 2 | Modir amel chatroom besaze va user ozv kone | `GROUP` / `CHANNEL` rooms; create by `OPERATIONS_MANAGER` (+ `SUPER_ADMIN`) |
| 3 | Modir amel + modir department chat baz kone; two-way ya channel one-way | `postPolicy`: `ALL_MEMBERS` \| `ADMINS_ONLY`; room admins = creator + dept manager where applicable |
| 4 | Modir amel to hame group/conversation ha hozor dashte bashe | Auto-add all active `OPERATIONS_MANAGER` (+ `SUPER_ADMIN`) as `ChatRoomMember` with `ADMIN` role on every room |
| 5 | Read / unread + delivered | Per-recipient `ChatMessageReceipt`: `deliveredAt`, `readAt` |
| 6 | Online / offline / last seen | `UserPresence` table + heartbeat API; online = `lastSeenAt` within 2 minutes |

**Out of scope v1:** WebSocket/SSE (use polling); SMS push for every message (optional in-app notification only); DM 1:1 unless added in M2; file attachments unless M3.

---

## 2. Schema (additive migration)

### Enums

```prisma
enum ChatRoomKind {
  DEPARTMENT  // auto, 1:1 with Department
  GROUP       // custom multi-user, all members can post (unless policy says otherwise)
  CHANNEL     // broadcast; only admins post by default
}

enum ChatPostPolicy {
  ALL_MEMBERS
  ADMINS_ONLY
}

enum ChatMemberRole {
  MEMBER
  ADMIN
}

enum UserPresenceStatus {
  ONLINE
  OFFLINE
}
```

### Models

```prisma
model ChatRoom {
  id           String         @id @default(cuid())
  kind         ChatRoomKind
  nameFa       String
  departmentId String?        @unique  // DEPARTMENT rooms only
  department   Department?    @relation(...)
  postPolicy   ChatPostPolicy @default(ALL_MEMBERS)
  isActive     Boolean        @default(true)
  createdById  String?
  createdAt    DateTime       @default(now())
  updatedAt    DateTime       @updatedAt

  members  ChatRoomMember[]
  messages ChatMessage[]

  @@index([kind, isActive])
}

model ChatRoomMember {
  roomId   String
  userId   String
  role     ChatMemberRole @default(MEMBER)
  joinedAt DateTime       @default(now())

  room ChatRoom @relation(...)
  user User     @relation(...)

  @@id([roomId, userId])
  @@index([userId])
}

model ChatMessage {
  id        String   @id @default(cuid())
  roomId    String
  authorId  String
  body      String   @db.Text
  createdAt DateTime @default(now())

  room      ChatRoom            @relation(...)
  author    User                @relation(...)
  receipts  ChatMessageReceipt[]

  @@index([roomId, createdAt])
}

model ChatMessageReceipt {
  messageId   String
  userId      String
  deliveredAt DateTime?
  readAt      DateTime?

  message ChatMessage @relation(...)
  user    User        @relation(...)

  @@id([messageId, userId])
  @@index([userId, readAt])
}

model UserPresence {
  userId     String   @id
  status     UserPresenceStatus @default(OFFLINE)
  lastSeenAt DateTime @default(now())
  updatedAt  DateTime @updatedAt

  user User @relation(...)
}
```

### Department membership rule (v1)

**Member** = `Department.managerId` (if set) ∪ all `DepartmentOperator.userId` for that department.  
`EmployeeProfile.departmentId` is **not** used unless product amends this plan.

### Ops manager omnipresence

On room create/sync:

- All active users with `role IN (OPERATIONS_MANAGER, SUPER_ADMIN)` are upserted as `ChatRoomMember` with `ADMIN`.
- Removing them from a room is blocked by service invariant.

---

## 3. Permissions (catalog)

| Key | Who (default seed) |
|-----|---------------------|
| `messenger.read` | All staff roles (not `EXTERNAL_USER`) |
| `messenger.send` | All staff |
| `messenger.manage_rooms` | `OPERATIONS_MANAGER`, `SUPER_ADMIN` |
| `messenger.manage_dept_rooms` | `DEPARTMENT_LEADER` (own dept channel create + member add within dept) |

Service ACL still checks room membership; permissions gate nav and create APIs.

---

## 4. Service surface

```
lib/services/messenger/
  permissions.ts      # assertMessengerAccess, canManageRoom, canPost
  presence.ts         # heartbeat, getPresenceBatch, listOnlineInRoom
  rooms/
    sync-department.ts  # ensure DEPARTMENT room + members from org
    create.ts           # GROUP/CHANNEL
    members.ts          # add/remove (guards)
    list.ts             # inbox for actor
  messages/
    send.ts
    list.ts
    receipts.ts         # markDelivered, markRead (up to messageId)
  notify.ts             # MESSAGE_RECEIVED after commit
```

**Hooks from CRM Admin:** after `assignDepartmentOperator` / `removeDepartmentOperator` / department manager change → call `syncDepartmentChatRoom(departmentId)`.

---

## 5. API / UI

| Surface | Purpose |
|---------|---------|
| `GET/POST /api/messenger/rooms` | List + create |
| `GET/POST /api/messenger/rooms/[id]/messages` | Thread + send |
| `POST /api/messenger/rooms/[id]/read` | Mark read cursor |
| `POST /api/messenger/presence/heartbeat` | Online + lastSeen |
| `GET /api/messenger/presence` | Batch presence for room members |
| `app/(app)/messenger/` | Inbox + thread (client poll 5–10s on open thread) |
| Sidebar `MSG-01` | Unread badge (per-request + poll on focus) |

---

## 6. Receipt semantics

| State | Rule |
|-------|------|
| **Delivered** | Client calls `markDelivered` after fetching messages (or auto on list API for active thread participants except author) |
| **Read** | Client calls `markRead(roomId, upToMessageId)` when thread visible |
| **Unread count** | Messages in member's rooms where ∃ receipt with `readAt IS NULL` and `authorId ≠ self` |

---

## 7. Presence semantics

| State | Rule |
|-------|------|
| **Online** | `lastSeenAt >= now() - 2 minutes` AND last heartbeat set `ONLINE` |
| **Offline** | Otherwise |
| **Last seen** | Persian relative time from `lastSeenAt` in UI |

Heartbeat: `POST` every 30s while messenger page focused; set `OFFLINE` on `beforeunload` (best-effort).

---

## 8. Milestones

| Phase | Deliverable | Status |
|-------|-------------|--------|
| **M0** | ADR-038 accepted; this plan | **COMPLETE** (ADR accepted 2026-07-28) |
| **M1** | Schema migration + `ensureDepartmentChatRoom` + core services (list rooms, send, list messages) + permission catalog + thin API | **COMPLETE** |
| **M2** | Receipts + unread counts + presence heartbeat | **COMPLETE** |
| **M3** | Room admin UI (create group/channel, add/remove members) + dept leader scope | **COMPLETE** |
| **M4** | Messenger UI (inbox, thread, presence indicators) + nav badge | **COMPLETE** |
| **M5** | `MESSAGE_RECEIVED` in-app notification + CRM admin sync hooks | **COMPLETE** |
| **M6** | Manual QA checklist + docs / ADR / handoff closeout | **COMPLETE** |

**All milestones M1–M6 are COMPLETE.** Module is ready for stakeholder review of
ADR-038 and operator smoke via `docs/features/messenger/messenger-m6-qa-checklist.md`.

---

## 9. Non-goals (v1)

- WebSocket / SSE realtime transport
- End-to-end encryption
- Message edit/delete (optional M7)
- External user access
- Search adapter for messages
- Audit dual-write on every message (volume); optional gap events for room admin only

---

## 10. Open questions for stakeholder

1. **Ozv department:** faghat operator + manager, ya `EmployeeProfile.departmentId` ham? (Plan: operator + manager)
2. **Modir amel to hame room ha:** baghie mibinan ke modir amel ozve room hast? (Plan: yes, visible ADMIN member)
3. **DM 1:1** beyn do nafar lazem hast ya faghat room/group? (Plan: out of v1 unless requested)

---

## 11. Known environment notes (follow-up — do not fix under Messenger)

### Prisma shadow-DB `migrate dev` P3006

Local `npx prisma migrate dev` can fail with **P3006** when replaying history
into the shadow database (observed on legacy migration
`20260716155953_notifications_n1` — e.g. missing `FieldMission.updatedAt` in
shadow replay). This is an **infra / migration-history** issue, not a Messenger
schema defect.

| Milestone | Workaround used locally |
|-----------|-------------------------|
| **M2** | `npx prisma db push` + `npx prisma generate`; migration SQL still committed |
| **M5** | Same as M2 |

**Follow-up (separate task):** repair shadow-DB / migration history so
`migrate dev` works cleanly for all developers. Do **not** silently rediscover
this during messenger work — treat committed `prisma/migrations/**` as the
source of truth for `migrate deploy` in CI/prod, and document any local
`db push` use in the milestone report when it happens.
