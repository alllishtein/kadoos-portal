# Ops note — argon2 password hashing process isolation

**Date:** 2026-08-29  
**Related:** ADR-040, `lib/auth/password.ts`, `lib/services/user-admin/password.ts`

## Symptom

Setting a static password for one user (admin set-password) could take down the **entire** Node/portal process when `@node-rs/argon2` native binding crashes or is missing. Every session then loses `/dashboard` until container restart.

## Hardening (shipped)

1. `hashPassword` / `verifyPassword` catch native failures: hash throws `PasswordCryptoError`; verify returns `false`.
2. Admin set-password and change-own-password run `probeArgon2()` (or catch `PasswordCryptoError`) **before** writing `passwordHash`, and return a clear FA error (`INTERNAL`) without aborting the isolate.
3. Smoke: `npx tsx scripts/verify-argon2.ts` → `ARGON2_PROBE_OK`.
4. Docker image must continue copying `@node-rs/argon2` native binaries (existing Dockerfile pattern).

## Operator action if probe fails in production

1. Do **not** keep retrying set-password in a loop.
2. Restart the app container after confirming the image includes `@node-rs/argon2` for the host arch.
3. Re-run `npx tsx scripts/verify-argon2.ts` inside the container.
4. Prefer OTP login until crypto is healthy.
