# Homepage follow-up — footer polish + hero structural bay (2026-07-31)

> Extends `homepage-redesign-2026-07-31.md`. Presentation only.

## Footer polish (shared `WebsiteFooter`)

- Conversion band: `website-blueprint-panel` + slow `website-blueprint-panel-animated`, `--section-y-sm` rhythm, clearer CTA wrap hierarchy (same hrefs/labels).
- Newsletter: paper/hairline inset (`border-ink/15 bg-paper`) instead of solid blueprint slab; form `surface="light"`.
- Link columns: slightly stronger title weight + spacing.
- Conversion band wrapped in `WebsiteReveal` (respects reduced motion).
- Content/behavior unchanged; applies on all marketing pages via shell.

## Hero 3D — Structural Bay Wireframe

Sparse line-only axonometric structural bay (columns / beams / slab edge / dimension ticks) in paper-muted strokes over the existing hero photo + dark wash. Slow idle yaw + subtle pointer parallax. Does not replace photo/LCP image.

> **Superseded (2026-08-01):** Home overlay now mounts the procedural industrial building (`hero-building.ts`). See `homepage-hero-building-3d-2026-08-01.md`. `structural-bay.ts` is demoted/unused.

### Skip WebGL entirely when

- `prefers-reduced-motion: reduce`
- viewport width `< 768`
- `navigator.connection.saveData`
- `navigator.deviceMemory ≤ 4` (when defined)
- WebGL context unavailable / Three init failure  

Fallback: existing photo + `HomeHeroBlueprintArt` SVG.

### Technical notes

- `three` only (no R3F); dynamic `import('three')` after `requestIdleCallback` / `setTimeout(0)`.
- DPR capped `Math.min(devicePixelRatio, 1.5)`.
- Pause `rAF` when hero off-screen (`IntersectionObserver`); dispose geometry/material/renderer + `forceContextLoss` on unmount.
- Overlay: `pointer-events: none`, `aria-hidden`.

### Measured bundle impact (`npm run build`, webpack)

| Asset | Raw | gzip (level 9) |
|-------|-----|----------------|
| Lazy `three` chunk `static/chunks/b536a0f1.*.js` (loadable: `home-hero-atmosphere-overlay.tsx -> three`) | **681,707 B** | **169,836 B (~166 KB)** |
| `(marketing)/page` client chunk | 8,305 B | 3,073 B |

The `three` chunk is **not** in the initial homepage graph — it loads only after idle + gates pass (`react-loadable-manifest.json`). Incremental first-load cost when WebGL is skipped: ~0 for `three` itself (island shell stays in page chunk).

## Footer stronger visual pass (same day, after subtle-pass diagnosis)

Conversion band is **inverted paper** (not blueprint): `bg-paper`, `border-t-2` + `border-t-signal`, 4px `bg-signal` start bar, light-surface CTAs. Newsletter card strengthened with `border-ink/20` + `shadow-sm` on `bg-paper-dim` chrome. Shared `WebsiteFooter` — consistent on `/`, `/services`, `/about`, `/contact`.

**Superseded** later the same day by the structural **Title Block** redesign — see `footer-title-block-2026-07-31.md`.

| Check | Result |
|-------|--------|
| Desktop WebGL active + CTA box/href | Pass |
| Mobile `<768` → `data-hero-webgl=idle` | Pass |
| `prefers-reduced-motion` → no active WebGL | Pass |
| `saveData` / `deviceMemory=4` init scripts | Pass (no active WebGL) |
| Navigate home↔about ×4 — canvas count 1 on home, 0 on about | Pass (no accumulation) |
| Footer newsletter + conversion on `/`, `/about`, `/contact`, `/services` | Pass |

Screenshots: `docs/features/website/screenshots/hero-webgl-desktop.jpg`, `hero-fallback-mobile.jpg`, `hero-fallback-reduced-motion.jpg`, `footer-after-home.jpg`, `footer-after-about.jpg`, `footer-after-contact.jpg`, `footer-after-services.jpg`.

## Files

- `components/website/website-footer.tsx`
- `components/website/website-newsletter-form.tsx` (`surface` prop)
- `components/website/home/home-hero-atmosphere-overlay.tsx` (new)
- `components/website/home/home-hero-media.tsx`
- `lib/website/hero-webgl-gate.ts` (new)
- `lib/website/structural-bay.ts` (new)
- dependency: `three`, `@types/three`
