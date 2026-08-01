# Homepage redesign — lean composition (2026-07-31)

> **Status:** Complete (presentation only)  
> **Route:** `/` → `app/(marketing)/page.tsx` → `HomePageView`  
> **Constraint:** No CMS schema/loader key removals; no backend changes beyond unused personalization fetch on home

## Rendered section order

1. Hero (CMS `hero`) — unchanged CTAs/media  
2. Intro strip — CMS `intro.description` only (who / mission / vision not rendered)  
3. Stats (CMS `stats`) — scroll-triggered count-up  
4. Services (CMS `services`) — staggered scroll reveal  
5. Projects (CMS `projects`) — staggered scroll reveal  
6. Recruitment CTA (CMS `recruitment`) — sole mid/end-page conversion block  

## Removed from home render (CMS seeds/keys retained)

Gallery strip · Why Kadoos · FAQ preview · Final CTA · Personalization band · News teasers  

`getHomeContent()` still resolves those section keys for admin/static fallback; home simply does not render them. Personalization fetch was dropped from `HomePageView` only.

## Shell

`WebsiteContextualCta` returns `null` on pathname `/`; still shows on other marketing pages.

## Motion

- `WebsiteReveal` — IntersectionObserver + existing `.website-reveal` / `--motion-med`; respects `prefers-reduced-motion`  
- `HomeStatsGrid` — count-up on enter; static end values under reduced motion  

## Files

- `components/website/home/home-page-view.tsx`  
- `components/website/home/home-stats-grid.tsx`  
- `components/website/website-reveal.tsx`  
- `components/website/website-contextual-cta.tsx`  
- `components/website/index.ts`  
- `app/globals.css` (transform-only `.website-reveal`)

## Screenshots (after)

Saved under `docs/features/website/screenshots/`:

- `home-after-desktop-fold.jpg` / `home-after-desktop-full.jpg`
- `home-after-tablet-fold.jpg` / `home-after-tablet-full.jpg`
- `home-after-mobile-fold.jpg` / `home-after-mobile-full.jpg`

Note: marketing footer still includes its own conversion + newsletter bands (site chrome, not the removed home Final CTA / contextual band).

## Follow-up (same day)

Footer polish + Structural Bay WebGL hero: see `docs/features/website/homepage-followup-footer-hero-3d-2026-07-31.md`.  
Interactive procedural building hero (2026-08-01): see `docs/features/website/homepage-hero-building-3d-2026-08-01.md`.

### Footer stronger visual pass (2026-07-31, later)

Conversion band inverted to paper (`#eae7dd`) with `border-t-2 border-signal` + 4px start-edge `bg-signal` bar — intentionally **not** another blueprint panel (avoids twinning the home recruitment section). Newsletter card: `border-ink/20` + `shadow-sm` on `paper-dim` chrome. Screenshots: `footer-strong-home-glance.png`, `footer-strong-home-full.png`.
