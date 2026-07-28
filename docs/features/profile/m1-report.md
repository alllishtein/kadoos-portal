# Profile M1 — Schema + profile domain foundation

> **Status:** COMPLETE (2026-07-28)  
> **Plan:** `docs/features/profile/implementation-plan.md` · **ADR:** ADR-039 / ADR-040 (shared fields)

## Delivered

| Item | Location |
|------|----------|
| Additive migration | `prisma/migrations/20260728120000_profile_avatar_password_login/` |
| User fields | `avatarStorageKey`, `passwordLoginEnabled`, `passwordHash`, `passwordUpdatedAt` |
| Profile services | `lib/services/profile/` |
| Validations | `lib/validations/profile.ts` |
| Self profile API | `GET/PATCH /api/profile` |
| Avatar upload/delete | `POST/DELETE /api/profile/avatar` |
| Avatar download | `GET /api/profile/avatar/[userId]` (auth required, inline) |
| Session freshness | `ActiveSessionUser.hasAvatar`, `passwordLoginEnabled` |
| Audit labels | `PROFILE_*`, `PASSWORD_*` under USER_ADMIN |

## Notes

- Avatar MIME allowlist: jpeg/png/webp; max 2MB; magic-byte sniff.
- Storage path: `avatars/{userId}/{uuid}.{ext}` via private storage provider.
- Password hash helpers / login path deferred to password-login M4.
- Apply migration with `npx prisma migrate deploy` when DB is available.
