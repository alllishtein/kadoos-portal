# Auth — source inventory

Checklist of significant source files. No documentation prose yet.

## Schema / models
- [x] prisma/schema.prisma — `User` (auth fields), `OtpChallenge`
- [x] prisma/migrations/20260728120000_profile_avatar_password_login/migration.sql — see Shared for full migration list

## Core auth
- [x] auth.ts
- [x] auth.config.ts
- [x] middleware.ts
- [x] lib/auth/session.ts
- [x] lib/auth/active-user.ts
- [x] lib/auth/otp.ts
- [x] lib/auth/password.ts
- [x] lib/auth/password-login.ts
- [x] types/next-auth.d.ts

## API routes
- [x] app/api/auth/[...nextauth]/route.ts
- [x] app/api/auth/login-options/route.ts
- [x] app/api/auth/otp/request/route.ts
- [x] app/api/auth/otp/verify/route.ts
- [x] app/api/auth/password/route.ts

## Actions / validations
- [x] lib/actions/auth.ts
- [x] lib/validations/auth.ts

## UI / pages
- [x] app/(public)/login/layout.tsx
- [x] app/(public)/login/page.tsx
- [x] components/auth/login-form.tsx

## Scripts / verification
- [x] scripts/test-melipayamak-otp.ts
- [x] scripts/smoke-profile-password.ts

## Depends on Shared
- SMS providers (`lib/providers/sms/*`) for OTP delivery
- `lib/utils/safe-callback-url.ts`, `lib/utils/mobile.ts`
