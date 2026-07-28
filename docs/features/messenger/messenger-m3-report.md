# Messenger M3 Report — Admin Room Management

> **Status:** Complete  
> **Date:** 2026-07-27  
> **Scope:** Admin-only room lifecycle (create GROUP/CHANNEL, update, deactivate, member add/remove) + thin HTTP APIs — no chat UI  
> **Constraint:** No schema migration; M4+ not started

---

## 1. Architecture

M3 adds **management** surfaces on top of M1 room services and M2 receipts/presence. Chatting remains API-only until M4.

| Capability | Mechanism |
|------------|-----------|
| Admin list | `listAdminRooms` — GROUP/CHANNEL only; dept leaders scoped to `Department.managerId` |
| Create room | Reuses `createChatRoom` via server action + optional `departmentId` for dept leaders |
| Update room | `updateRoom` — name + postPolicy; DEPARTMENT postPolicy locked to ALL_MEMBERS |
| Deactivate | `deactivateRoom` — soft `isActive=false`; DEPARTMENT kind forbidden |
| Members | `addMember` / `removeMember`; duplicate → CONFLICT; ops-manager omnipresence protected |
| ACL | `messenger.manage_rooms` (full) or `messenger.manage_dept_rooms` (department-scoped rooms only) |

---

## 2. Files added

### Services

- `lib/services/messenger/rooms/admin-queries.ts`
- `lib/services/messenger/rooms/members.ts`
- `lib/services/messenger/rooms/update.ts`
- `lib/services/messenger/rooms/deactivate.ts`

### API routes

- `app/api/messenger/rooms/[id]/route.ts` — `PATCH`
- `app/api/messenger/rooms/[id]/deactivate/route.ts` — `POST`
- `app/api/messenger/rooms/[id]/members/route.ts` — `GET` / `POST` / `DELETE`

### Admin UI

- `app/(app)/admin/messenger/page.tsx`
- `app/(app)/admin/messenger/[id]/page.tsx`
- `components/messenger/messenger-room-table.tsx`
- `components/messenger/messenger-room-form.tsx`
- `components/messenger/messenger-room-update-form.tsx`
- `components/messenger/messenger-room-deactivate-button.tsx`
- `components/messenger/messenger-room-member-panel.tsx`

### Actions / constants

- `lib/actions/messenger.ts`
- `lib/constants/messenger.ts`

### Docs

- `docs/features/messenger/messenger-m3-report.md`

---

## 3. Files modified

- `lib/services/messenger/errors.ts` — `CONFLICT` code
- `lib/services/messenger/permissions.ts` — `hasMessengerAdminAccess`, `assertCanManageExistingRoom`, `findManagedDepartmentIds`
- `lib/validations/messenger.ts` — admin create, update, member schemas
- `lib/api/messenger.ts` — `CONFLICT` → HTTP 409
- `lib/constants/app-nav.ts` — sidebar `MSG-ADMIN-01`
- `docs/canon/progress.md`
- `docs/features/messenger/messenger-implementation-plan.md`

---

## 4. Verification

| Check | Result |
|-------|--------|
| New Prisma migration | **None** (not required) |
| `npx tsc --noEmit` | Pass |
| Scoped `eslint` (messenger services, actions, API, components, admin pages) | Pass |

---

## 5. Explicit non-goals (M3)

- Messenger inbox / thread chat UI (M4)
- Sidebar unread badge for end users (M4)
- `MESSAGE_RECEIVED` notifications (M5)
- CRM admin `ensureDepartmentChatRoom` sync hooks (M5)
- Bulk department room seed
- DEPARTMENT room admin list (system-managed via org sync)
- ADR-038

---

## Stop

Messenger **M3** is complete. **Do not begin M4.**
