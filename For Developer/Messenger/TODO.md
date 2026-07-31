# Messenger — source inventory

## Schema / models
- [x] prisma/schema.prisma — `ChatRoom`, `ChatRoomMember`, `ChatMessage`, `ChatMessageReceipt`, `UserPresence` (+ chat enums)

## Services — rooms
- [x] lib/services/messenger/rooms/create.ts
- [x] lib/services/messenger/rooms/update.ts
- [x] lib/services/messenger/rooms/list.ts
- [x] lib/services/messenger/rooms/inbox.ts
- [x] lib/services/messenger/rooms/thread.ts
- [x] lib/services/messenger/rooms/members.ts
- [x] lib/services/messenger/rooms/deactivate.ts
- [x] lib/services/messenger/rooms/admin-queries.ts
- [x] lib/services/messenger/rooms/sync-department.ts
- [x] lib/services/messenger/rooms/omnipresence.ts

## Services — messages / presence / shared
- [x] lib/services/messenger/messages/send.ts
- [x] lib/services/messenger/messages/list.ts
- [x] lib/services/messenger/messages/receipts.ts
- [x] lib/services/messenger/presence.ts
- [x] lib/services/messenger/permissions.ts
- [x] lib/services/messenger/notify.ts
- [x] lib/services/messenger/user-identity.ts
- [x] lib/services/messenger/request-cache.ts
- [x] lib/services/messenger/errors.ts

## Actions / API / validations / constants / client
- [x] lib/actions/messenger.ts
- [x] lib/validations/messenger.ts
- [x] lib/constants/messenger.ts
- [x] lib/api/messenger.ts
- [x] app/api/messenger/inbox/route.ts
- [x] app/api/messenger/unread-count/route.ts
- [x] app/api/messenger/presence/route.ts
- [x] app/api/messenger/presence/heartbeat/route.ts
- [x] app/api/messenger/rooms/route.ts
- [x] app/api/messenger/rooms/[id]/route.ts
- [x] app/api/messenger/rooms/[id]/messages/route.ts
- [x] app/api/messenger/rooms/[id]/members/route.ts
- [x] app/api/messenger/rooms/[id]/participants/route.ts
- [x] app/api/messenger/rooms/[id]/read/route.ts
- [x] app/api/messenger/rooms/[id]/deactivate/route.ts

## UI — staff messenger
- [x] app/(app)/messenger/layout.tsx
- [x] app/(app)/messenger/page.tsx
- [x] app/(app)/messenger/[roomId]/page.tsx
- [x] components/messenger/messenger-inbox-list.tsx
- [x] components/messenger/messenger-thread.tsx
- [x] components/messenger/messenger-composer.tsx
- [x] components/messenger/messenger-unread-badge.tsx
- [x] components/messenger/messenger-presence-badge.tsx
- [x] components/messenger/messenger-heartbeat.tsx

## UI — admin rooms
- [x] app/(app)/admin/messenger/page.tsx
- [x] app/(app)/admin/messenger/[id]/page.tsx
- [x] components/messenger/messenger-room-table.tsx
- [x] components/messenger/messenger-room-form.tsx
- [x] components/messenger/messenger-room-update-form.tsx
- [x] components/messenger/messenger-room-member-panel.tsx
- [x] components/messenger/messenger-room-deactivate-button.tsx

## Scripts
- [x] scripts/sync-department-chat-rooms.ts

## Cross-links
- Department sync depends on CRM Admin departments
- Avatars from Profile
- Notify hooks into Notifications
