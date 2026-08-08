# Password Login M5 — Dual login UI + self password change

> **Status:** COMPLETE (2026-07-28)

## Delivered

| Item | Location |
|------|----------|
| Login tabs SMS / password | `components/auth/login-form.tsx` |
| Password login API consumption | `POST /api/auth/password` |
| Self password change form | `components/profile/profile-password-change-form.tsx` |
| Change API | `POST /api/profile/password` |

## UX notes

- Password tab always visible; server rejects when entitlement off (generic credentials error)
- Profile password section only when `passwordLoginEnabled`
- After OTP send: code field is focused; mobile SMS autofill via `autocomplete="one-time-code"` + Web OTP API when supported (`useOtpCodeAutofill`)
