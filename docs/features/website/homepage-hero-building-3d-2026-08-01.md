# Homepage hero — interactive procedural building (2026-08-01)

> Extends `homepage-followup-footer-hero-3d-2026-07-31.md` (sparse structural bay).  
> **Status:** Frontend complete (no schema/API).  
> **Fallback ladder:** full building WebGL → photo + `HomeHeroBlueprintArt` SVG.  
> Intermediate `structural-bay` wireframe demoted (file kept, not wired).

## Concept

Blueprint-procedural industrial massing (production hall + multi-storey office wing) over the existing hero photo. Unlit fills + `EdgesGeometry` / line accents in paper-muted strokes (`#b7d4e2`), `mix-blend-screen`. Matches Kadoos EPC / industrial portfolio tone — not photoreal GLB.

## Construction sequence (~5.2s, play once on viewport enter)

1. Foundation slab / footings  
2. Steel frame (columns + beams) + sparse scaffolding lines  
3. Floor plates  
4. Cladding + window recesses  
5. Roof / parapet  
6. Scaffolding fades out → settled complete state  

Ease-out per stage. No loop. Then slow idle (`OrbitControls.autoRotate`) + user orbit on desktop.

## Interaction

| Surface | Behavior |
|---------|----------|
| Desktop `(pointer: fine)` | After construction: drag anywhere on hero media plane to orbit. `enableZoom: false`, no pan. Wheel scrolls the page. |
| Touch / coarse pointer | No OrbitControls (even if WebGL somehow mounted). Idle yaw only if scene runs. |
| Hint | `// DRAG TO ORBIT` + `بکشید تا بچرخد` — fades after first drag or 4s |
| a11y | Canvas `tabIndex={-1}`, host `aria-hidden`; CTAs stay clickable via `WebsiteHero` `interactiveMedia` pointer-events split |

## Gating (stricter than legacy bay)

Skip WebGL when **any** of:

- `prefers-reduced-motion: reduce`
- viewport width `< 1024` (was 768)
- `navigator.connection.saveData`
- `navigator.deviceMemory ≤ 8` (was 4)
- WebGL unavailable / init failure  

→ photo + SVG. Orbit is effectively desktop + capable-device only.

## Technical

- `three` only (+ `three/addons/controls/OrbitControls.js`); dynamic import after idle  
- DPR ≤ 1.5; `powerPreference: "low-power"`; pause `rAF` off-screen; dispose + `forceContextLoss` on unmount  
- Target budget: ≤ ~20–30k tris, ≤ ~15–25 draw calls, unlit materials, no shadows/PBR  
- `WebsiteHero` `interactiveMedia`: media receives pointers; content stack `pointer-events-none` with `a`/`button` re-enabled  

## Files

- `lib/website/hero-building.ts` (new)
- `lib/website/hero-webgl-gate.ts` (stricter gates + `canUseHeroOrbitControls`)
- `components/website/home/home-hero-atmosphere-overlay.tsx`
- `components/website/website-hero.tsx` (`interactiveMedia`)
- `components/website/home/home-page-view.tsx`
- `lib/website/structural-bay.ts` (demoted, unused by UI)

## Measured bundle impact (`npm run build`, webpack)

| Asset | Raw | gzip (level 9) |
|-------|-----|----------------|
| Lazy `three` chunk `static/chunks/b536a0f1.*.js` (loadable: `home-hero-atmosphere-overlay.tsx -> three`) | **681,707 B** | **170,526 B (~167 KB)** |
| Lazy OrbitControls addon chunk `static/chunks/3534.*.js` | **18,885 B** | **4,169 B (~4 KB)** |
| `(marketing)/page` client chunk (includes procedural building island) | **12,680 B** | **4,660 B (~4.6 KB)** |

The `three` + OrbitControls chunks are **not** in the initial homepage graph — they load only after idle + gates pass (`react-loadable-manifest.json`). Incremental first-load cost when WebGL is skipped: ~0 for `three` itself. Prior sparse-bay three chunk was ~170 KB gzip; OrbitControls adds ~4 KB gzip on capable desktops only.

## Verification checklist

| Check | Result (2026-08-01 Playwright vs localhost:3000) |
|-------|----------|
| Desktop ≥1024, capable device | **Pass** — `data-hero-webgl=active`; construction + settle + orbit |
| Width `<1024` (800 + iPhone) | **Pass** — idle / SVG fallback |
| `prefers-reduced-motion` | **Pass** — idle |
| `saveData` / `deviceMemory≤8` | **Pass** — idle |
| Navigate home↔about ×2 | **Pass** — about canvases 0; home active count 1 (no leak) |
| Wheel scrolls page | **Pass** — scrollY 0→600 |
| CTAs clickable | **Pass** — hero CTA visible/hit |
| Screenshots | `docs/features/website/screenshots/hero-building-*.png` |

Re-run: `HERO_VERIFY_BASE=http://localhost:3000 node scripts/verify-hero-building.mjs`
