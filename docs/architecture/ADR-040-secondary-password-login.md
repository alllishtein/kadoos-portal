# ADR-040 — Secondary password login (per-user entitlement)

**Status:** Accepted (2026-07-28)  
**Plan:** `docs/features/password-login/implementation-plan.md`  
**Supersedes (partially):** ADR-013 “no password staff login” — **OTP remains primary**; password is additive.

## Context

SUPER_ADMIN needs password sign-in (OTP-only is operationally painful). Other users may receive the same capability only when a SUPER_ADMIN enables it per user.

## Decision

1. Keep mobile OTP as the default and always-available identity path (ADR-013 core unchanged).
2. Add optional password credentials on Auth.js Credentials provider: `{ mobile, password }` alongside OTP session tickets.
3. Gate password login with `User.passwordLoginEnabled && User.passwordHash && User.isActive`.
4. Only SUPER_ADMIN may enable/disable the flag and set/reset passwords.
5. Entitled users may change their own password from profile (requires current password).
6. Hash with argon2id via `@node-rs/argon2`; wrap hash/verify so native failures become controlled errors (ops: `docs/ops/password-argon2-process-isolation.md`).

## Consequences

- Shared migration with profile fields (`passwordHash`, `passwordLoginEnabled`, `passwordUpdatedAt`).
- Login UI offers SMS vs password tabs; server is source of truth for entitlement.
- Does not introduce email/OAuth or password-primary auth.
