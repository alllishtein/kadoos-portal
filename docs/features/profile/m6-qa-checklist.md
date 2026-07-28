# Profile & Avatar — M6 QA Checklist

> **Status:** CLOSEOUT (2026-07-28)

## Pre-flight

- [ ] `npx prisma migrate deploy` applied (`20260728120000_profile_avatar_password_login`)
- [ ] `npx prisma generate` ok
- [ ] Storage writable (`STORAGE_PROVIDER=local` or S3 configured)

## Profile self-service

- [ ] `/profile` loads for authenticated user
- [ ] Mobile field is read-only
- [ ] Name / email save via PATCH
- [ ] Avatar upload jpeg/png/webp ≤ 2MB succeeds
- [ ] Oversized / wrong MIME rejected
- [ ] Avatar delete clears image; initials fallback shows
- [ ] User menu shows circular avatar / initials
- [ ] Sidebar «پروفایل من» navigates correctly

## Messenger avatars

- [ ] Thread bubbles show circular avatar (or initials)
- [ ] Participant strip shows avatars
- [ ] Inbox list shows last-author avatar when present
- [ ] Member admin panel shows avatars
- [ ] Avatar GET requires session (`/api/profile/avatar/[userId]`)

## Audit

- [ ] PROFILE_UPDATED / PROFILE_AVATAR_* appear in self activity when applicable

## Related

Password path QA: `docs/features/password-login/m6-qa-checklist.md`
