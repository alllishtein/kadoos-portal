# Password Login (Secondary Auth) — Implementation Plan

> **Status:** M0–M6 COMPLETE (2026-07-28)  
> **Authority:** Profile / Avatar / Password Login program (2026-07-28)  
> **Related:** [profile plan](../profile/implementation-plan.md), ADR-040 (extends ADR-013 — OTP remains primary)

## Goals

1. Additive **mobile + password** login path via Auth.js Credentials (alongside OTP).
2. Per-user `passwordLoginEnabled` — only `SUPER_ADMIN` toggles.
3. `SUPER_ADMIN` sets/resets password; entitled users change password from `/profile`.

## Locked decisions

| Topic | Decision |
|-------|----------|
| Entitlement | Per-user `passwordLoginEnabled` (default `false`) |
| Who sets first | SUPER_ADMIN set/reset |
| Self change | Allowed when flag enabled (current + new + confirm) |
| OTP | Always available; not replaced |
| Hash | argon2id via `@node-rs/argon2`; process-isolated (never let native crash kill the portal) — see `docs/ops/password-argon2-process-isolation.md` |
| Enumeration | Generic failure messages on login |

## Milestones

| ID | Scope | Status |
|----|-------|--------|
| M0 | Docs foldering + this plan + ADR-040 draft | ✅ |
| M4 | Hash helpers, Credentials branch, admin toggle/set/reset, rate limit | ✅ |
| M5 | Dual login UI + self password change on profile | ✅ |
| M6 | QA checklist + canon updates | ✅ |

Schema fields `passwordHash`, `passwordLoginEnabled`, `passwordUpdatedAt` ship with profile M1 (shared migration).

## Out of scope

- Password-primary auth replacing OTP
- Email/OAuth login
- Automatic entitlement by role (except operational UX default when admin sets password for SUPER_ADMIN)

## Do not

- Store plaintext passwords
- Allow password login when flag off or hash missing
- Bypass rate limiting on password verify
