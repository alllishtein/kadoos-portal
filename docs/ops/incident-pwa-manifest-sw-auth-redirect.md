# Incident: PWA manifest / SW redirected to login

> Found: 2026-08-08 (full-app milestone smoke)  
> Severity: **High for PWA installability** (ERP/marketing pages unaffected)  
> Status: **Fixed** (2026-08-08)

## Symptom

Unauthenticated `GET /manifest.webmanifest` and `GET /sw.js` returned **307 → `/login`**.

Confirmed on local `next dev` and production `https://kadooseng.com` before the fix.

Icons under `/icons/*.png` were already **200** (matcher excluded image extensions).

## Root cause

`middleware.ts` matcher did **not** exclude `.webmanifest` or `/sw.js`, and
`isWebsitePublicPath()` did not list those paths. Anonymous requests hit the
auth gate and redirected to login → installability broken.

## Fix

1. `middleware.ts` matcher skips `manifest.webmanifest` and `sw.js`.
2. Early `NextResponse.next()` for those paths (defense in depth).
3. `isPwaPublicAssetPath` + `isWebsitePublicPath` in `lib/website/routes.ts`.

## Re-verify

```bash
curl -sI http://localhost:3000/manifest.webmanifest
curl -sI http://localhost:3000/sw.js
# expect 200 + application/manifest+json / javascript — not Location: /login

npx tsx scripts/smoke-milestone-test.ts
```

After deploy, repeat against `https://kadooseng.com`.
