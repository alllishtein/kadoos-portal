# Profile M3 — Messenger circular avatars

> **Status:** COMPLETE (2026-07-28)

## Delivered

| Surface | Change |
|---------|--------|
| Message DTOs | `author.hasAvatar` via `lib/services/messenger/user-identity.ts` |
| Inbox | `lastMessage.authorHasAvatar` + avatar beside preview |
| Thread | Circular avatar on bubbles + participant strip |
| Member panel | Avatar beside member name |

## Fallback

Initials from name (first letters) or last two digits of mobile when no avatar.
