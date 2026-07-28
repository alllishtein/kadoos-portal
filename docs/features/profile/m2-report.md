# Profile M2 — Self-service profile UI

> **Status:** COMPLETE (2026-07-28)

## Delivered

| Item | Location |
|------|----------|
| Profile page | `app/(app)/profile/page.tsx` |
| Edit form | `components/profile/profile-edit-form.tsx` |
| `UserAvatar` | `components/ui/user-avatar.tsx` |
| Nav item | `PRF-00` → `/profile` in `lib/constants/app-nav.ts` |
| User menu | Avatar + link to `/profile` |

## Behavior

- Edit name / email; mobile read-only
- Upload / replace / delete avatar (jpeg/png/webp ≤ 2MB)
- Link to activity when staff has activity access
