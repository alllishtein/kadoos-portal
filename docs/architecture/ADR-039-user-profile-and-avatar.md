# ADR-039 — User self-service profile and private avatars

**Status:** Accepted (2026-07-28)  
**Plan:** `docs/features/profile/implementation-plan.md`

## Context

Users need to complete/correct display identity and set a profile picture. Messenger currently shows only name/mobile text. Storage already supports private uploads (ADR-009/010/036).

## Decision

1. Add optional `User.avatarStorageKey` pointing at the private storage provider.
2. Self-service profile domain under `lib/services/profile/` for name, email, avatar upload/replace/delete.
3. Serve avatars via authenticated API (`GET /api/profile/avatar/[userId]`); any active authenticated user may read (needed for messenger).
4. Shared circular `UserAvatar` UI with initials fallback; messenger consumes the same component.
5. Mobile remains identity key for OTP — not editable on self-service profile.

## Consequences

- Additive Prisma migration only.
- No public CDN requirement for v1 avatars.
- Session/JWT may expose a derived avatar URL or `hasAvatar` flag for chrome; authoritative file stays private.
