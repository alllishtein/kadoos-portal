# Local dev — Turbopack first-compile vs `fetch` timeout

> Local-environment note only — **not** a production incident and **not**
> part of Team Tasks (ADR-047). Documented so the next Stage 3 harness does
> not treat a hung first compile as an ACL/API failure.

## What happened (2026-08-22)

On this Windows workstation, `next dev` (Next 16 Turbopack) logged
**Slow filesystem** (`.next/dev` cache write/compaction of tens of seconds
to ~100s). The first authenticated request to a **new** route
(`/api/team-tasks`) stayed in “Compiling …” longer than Node `fetch` /
undici’s default **headers timeout (~300s)**. The live-verify script then
failed with `UND_ERR_HEADERS_TIMEOUT` / “dev server not reachable” even
though Postgres and `npm run dev` were up.

A second run after the route was warm finished in about a minute.

## What to do

- Warm `/api/health` (and the route under test) with a long-timeout client
  before asserting business HTTP codes.
- In Stage 3 scripts, do **not** rely on default `fetch`. Use Node `http`
  with an explicit long timeout (Team Tasks: 15 minutes in
  `scripts/live-verify-team-tasks.ts`), or an undici `Agent` with raised
  `headersTimeout` if `undici` is a project dependency.
- Do not “fix” this by changing Team Tasks / feature service code.

## Not this issue

Disabled `SiteFeatureFlag` looking like an ACL bug is a different local
gotcha — see `docs/ops/local-dev-site-features.md`.

Truncated / half-written `.next/dev/types` while `tsc` runs alongside `next
dev` is a different gotcha — see
`docs/ops/local-dev-turbopack-types-corruption.md`.
