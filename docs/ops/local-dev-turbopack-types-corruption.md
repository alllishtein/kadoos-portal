# Local dev — Turbopack `.next/dev/types` corruption

> Local-environment note only — **not** a production incident.
> Surfaced 2026-11-11 during Website CMS Stage 4 `tsc` while `next dev` was running.

## What happened

On this Windows workstation, concurrent Turbopack writes left
`.next/dev/types/validator.ts` truncated mid-token (`pe __IsExpected` instead of
`type __IsExpected`) and `routes.d.ts` in a state that failed `tsc --noEmit`
(project `tsconfig.json` includes `.next/dev/types/**/*.ts`).

This is separate from the first-compile **headers timeout** note in
`local-dev-turbopack-first-compile.md`.

## What to do

1. Stop treating it as an app/type error in feature code.
2. Delete `.next/dev/types` (or the whole `.next/dev` cache) and re-run `tsc`,
   or run `npm run build` which regenerates production types under `.next/types`.
3. Prefer not running a long `tsc --noEmit` that includes `.next/dev/types`
   while Turbopack is actively rewriting those files.

## Related

- `docs/ops/local-dev-turbopack-first-compile.md`
