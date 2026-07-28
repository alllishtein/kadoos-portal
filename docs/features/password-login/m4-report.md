# Password Login M4 — Foundation (admin + auth provider)

> **Status:** COMPLETE (2026-07-28)  
> **ADR:** ADR-040

## Delivered

| Item | Location |
|------|----------|
| Hash helpers (argon2id via `@node-rs/argon2`) | `lib/auth/password.ts` |
| Authenticate + lockout (5 fails / 15 min) | `lib/auth/password-login.ts` |
| Credentials provider branch | `auth.ts` |
| Password login API | `POST /api/auth/password` |
| Admin set/reset + toggle | `lib/services/user-admin/password.ts` |
| Server actions | `setUserPasswordAction`, `setPasswordLoginEnabledAction` |
| Admin UI panel | `components/users/user-password-admin-panel.tsx` (SUPER_ADMIN only) |
| Schema lockout fields | `passwordFailedCount`, `passwordLockedUntil` |

## Rules

- Only SUPER_ADMIN toggles entitlement / sets password
- Enabling requires an existing hash
- Setting password for SUPER_ADMIN auto-enables flag
- OTP path unchanged
