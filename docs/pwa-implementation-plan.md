# PWA / Add to Home Screen — Implementation Plan

> Status: **Implemented** (2026-08-05)  
> Scope: **Installability only** — manifest, icons, minimal pass-through service worker.  
> Out of scope: push notifications, background sync, offline ERP, business-data caching.

---

## Summary

Kadoos Portal (marketing site + authenticated ERP shell on one domain) is now a installable Progressive Web App. Users on Android Chrome and iOS Safari can add the app to their home screen with the Kadoos brand mark, RTL Persian metadata, and blueprint/paper theme colors from ADR-015.

---

## Logo / icon source

| Asset | Location | Notes |
|-------|----------|-------|
| Official square logo | `public/brand/kadoos-logo.png` | 1024×1024, dark background, K mark + “KADOOS ENGINEERING GROUP” wordmark |
| UI usage | `components/brand/company-logo.tsx` | References `COMPANY_LOGO_PATH` in `lib/brand/constants.ts` |

**No placeholder monogram was generated.** The existing brand asset is square and suitable for PWA icons. Maskable variants add safe-zone padding on `--blueprint` (`#0F2C40`) per Android adaptive-icon guidelines.

### Follow-up (optional)

- Replace `public/brand/kadoos-logo.png` with a higher-fidelity export if marketing provides one, then re-run `npx tsx scripts/generate-pwa-icons.ts`.
- Consider a wordmark-free crop for very small favicon sizes if legibility is an issue at 16×16.

---

## Theme colors

| Manifest field | Value | Token | Rationale |
|----------------|-------|-------|-----------|
| `theme_color` | `#0F2C40` | `--blueprint` | Status bar / browser chrome on mobile; matches primary brand dark |
| `background_color` | `#EAE7DD` | `--paper` | Splash screen while the standalone shell loads; matches site page background |

---

## Explicit no-caching-of-business-data decision

**Decision:** The service worker must **not** cache authenticated or business responses.

**Why:**

- ERP modules (payroll, finance, tickets, messenger, profile) serve sensitive, session-bound data.
- Serving stale HTML or JSON offline after logout would be a privacy and compliance risk.
- Next.js already sets `Cache-Control: no-store` on many dynamic routes; the SW must not undermine that.

**Implementation:**

- `public/sw.js` intercepts **only** static PWA assets (`manifest.webmanifest`, `/icons/*`, `favicon.ico`).
- Middleware must leave `/manifest.webmanifest` and `/sw.js` anonymous (matcher skip + `isPwaPublicAssetPath`). Incident/fix: [`docs/ops/incident-pwa-manifest-sw-auth-redirect.md`](ops/incident-pwa-manifest-sw-auth-redirect.md).
- All `/api/**` requests, ERP path prefixes (`/dashboard`, `/tickets`, `/admin`, etc.), and responses with `Set-Cookie` or `Cache-Control: no-store` are never cached.
- Fetch handler default for everything else: **network pass-through** (no `event.respondWith`).

Registration runs only in **production** via `components/pwa/register-sw.tsx` to avoid dev HMR conflicts.

---

## Files added / changed

| File | Purpose |
|------|---------|
| `public/manifest.webmanifest` | Web app manifest (`name`, `short_name`, RTL, icons, standalone) |
| `public/icons/icon-192x192.png` | Standard icon |
| `public/icons/icon-512x512.png` | Standard icon |
| `public/icons/icon-192x192-maskable.png` | Maskable icon (safe zone) |
| `public/icons/icon-512x512-maskable.png` | Maskable icon (safe zone) |
| `public/icons/apple-touch-icon.png` | 180×180 iOS home screen |
| `public/icons/favicon-16x16.png` | Favicon |
| `public/icons/favicon-32x32.png` | Favicon |
| `public/favicon.ico` | Multi-size ICO (16 + 32) |
| `public/sw.js` | Installability-only service worker |
| `components/pwa/register-sw.tsx` | Client-side SW registration (prod only) |
| `app/layout.tsx` | `manifest`, `icons`, `themeColor` metadata + SW mount |
| `scripts/generate-pwa-icons.ts` | Regenerate icon set from source logo |
| `middleware.ts` / `lib/website/routes.ts` | Keep manifest + SW public (auth gate must not 307 → `/login`) |

**Not modified for installability itself:** auth providers, ERP services, or business logic.

---

## Manifest metadata

- **name:** `گروه مهندسین کادوس` (matches root `app/layout.tsx` metadata)
- **short_name:** `کادوس`
- **start_url:** `/`
- **display:** `standalone`
- **lang / dir:** `fa` / `rtl`

---

## Manual verification — Add to Home Screen

### Prerequisites

1. Production build: `npm run build && npm run start` (service worker is **not** registered in `next dev`).
2. Serve over HTTPS or `localhost` (required for service workers).

### Android Chrome

1. Open the site in Chrome.
2. Confirm Application → Manifest shows `گروه مهندسین کادوس` with icons and `theme_color` `#0F2C40`.
3. Application → Service Workers: `/sw.js` registered, status **activated**.
4. Menu → **Install app** / **Add to Home screen** (or the install banner if eligible).
5. Launch from home screen: opens in standalone mode (no browser URL bar), starts at `/`.

### iOS Safari

1. Open the site in Safari (iOS 16.4+ supports manifest; earlier versions use meta/icons only).
2. Share → **Add to Home Screen**.
3. Confirm name **کادوس** / full title and the Kadoos icon preview.
4. Launch from home screen: standalone Web App shell with blueprint status bar (`theme-color`).

### DevTools checks

- **Network:** Navigate ERP routes (`/dashboard`, `/tickets`) — responses must come from network, not `(ServiceWorker)`.
- **Application → Cache Storage:** Only `kadoos-pwa-static-v1` with manifest/icon entries.

---

## Regenerating icons

```bash
npx tsx scripts/generate-pwa-icons.ts
```

Source: `public/brand/kadoos-logo.png` → outputs under `public/icons/` and `public/favicon.ico`.

---

## Out of scope (by design)

- Push notifications
- Background sync
- Offline mode for ERP screens
- Service worker caching of `/api/**` or authenticated pages
