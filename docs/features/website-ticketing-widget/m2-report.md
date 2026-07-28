# Website floating ticketing widget — M2 report

> **Date:** 2026-07-28  
> **Status:** COMPLETE

## Delivered

- OTP phases inside `WebsiteSupportWidget`:
  - mobile → `POST /api/auth/otp/request`
  - code → `POST /api/auth/otp/verify` (session via existing Auth.js path)
- Change-number + resend-code controls
- If `WebsiteShell` already has a session user, widget skips OTP and opens on the ask step
- Error mapping aligned with login form codes

## Verification

- `npx tsc --noEmit` — pass
- `eslint` on widget + shell — pass
- Manual: request OTP (console SMS) → verify → advances to ask phase

## Next

M3 — name + question → profile update + ticket create.
