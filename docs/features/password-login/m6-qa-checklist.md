# Password Login — M6 QA Checklist

> **Status:** CLOSEOUT (2026-07-28)

## Admin (SUPER_ADMIN)

- [ ] User detail shows «ورود با رمز عبور» panel only for SUPER_ADMIN
- [ ] Set password (min 8) stores hash; SUPER_ADMIN auto-enables flag
- [ ] Non–super-admin users: set password then manually enable flag
- [ ] Cannot enable flag without password set
- [ ] Disable flag blocks password login; OTP still works
- [ ] Reset password clears lockout counters

## Login UI

- [ ] Tabs: ورود با پیامک / ورود با رمز
- [ ] OTP path unchanged (request → verify → session)
- [ ] Password success when enabled + correct password
- [ ] Wrong password → generic INVALID_CREDENTIALS message
- [ ] Disabled / no hash → same generic credentials error (no enumeration)
- [ ] Inactive user → USER_INACTIVE
- [ ] 5 failed attempts → RATE_LIMITED (~15 min)

## Self-service

- [ ] Profile shows change-password only when `passwordLoginEnabled`
- [ ] Wrong current password rejected
- [ ] Successful change allows login with new password

## Security smoke

- [ ] `passwordHash` never returned in profile / user admin JSON
- [ ] OTP remains available for all active users
