# Profile & Avatar — Implementation Plan

> **Status:** M0–M6 COMPLETE (2026-07-28)  
> **Authority:** Profile / Avatar / Password Login program (2026-07-28)  
> **Related:** [password-login plan](../password-login/implementation-plan.md), ADR-039, ADR-013 (OTP remains primary)

## Goals

1. Self-service profile at `/profile`: edit **name**, **email**, set **avatar**; **mobile read-only**.
2. Circular avatar in messenger (thread, inbox, members) with initials fallback.
3. When `passwordLoginEnabled`, user may **change** password from profile (set/reset is admin — see password-login plan).

## Locked decisions

| Topic | Decision |
|-------|----------|
| Editable fields | name, email, avatar (+ password change if enabled) |
| Mobile | Read-only on self-service |
| Avatar storage | Private storage provider (`local` / `s3`); authenticated GET |
| Avatar ACL | Any authenticated active user may fetch by `userId` |
| MIME / size | jpeg, png, webp; max ~2MB |

## Milestones

| ID | Scope | Status |
|----|-------|--------|
| M0 | Docs foldering + this plan + ADR-039 draft | ✅ |
| M1 | Schema (`avatarStorageKey`) + profile services + avatar API | ✅ |
| M2 | `/profile` UI + `UserAvatar` + nav | ✅ |
| M3 | Messenger circular avatars | ✅ |
| M6 | QA checklist + canon updates (shared closeout with password-login) | ✅ |

Password admin/login UI milestones live under [password-login](../password-login/implementation-plan.md) (M4–M5).

## Out of scope

- Changing mobile from self-service
- Public unauthenticated avatar URLs
- Replacing OTP auth

## Do not

- Put avatars under `public/`
- Trust client MIME alone without server checks
- Skip service-layer ACL on avatar upload/delete
