# Website Sprint 12 Report — Production Readiness & Enterprise Polish

> **Status:** Complete  
> **Date:** 2026-07-19  
> **Scope:** Performance, accessibility, SEO completion, CMS UX polish, production readiness, QA  
> **Constraint:** No architecture redesign; no ERP module changes; no Prisma schema changes; CMS-first + static fallback preserved (ADR-030 / ADR-031 / ADR-032)

---

## 1. Architecture

Sprint 12 is **additive polish** on the existing Website bounded context:

| Concern | Approach |
|---------|----------|
| Performance | `next/image` + AVIF/WebP config; longer media cache; font preload/adjustFontFallback; marketing `loading.tsx` |
| Accessibility | Skip link → `#main-content`; focus-visible rings; footer landmarks; contrast token tweak |
| SEO | CMS OG/Twitter wired through `buildCmsMetadata`; Organization extras; sitemap honors `sitemapInclude`; robots maintenance mode |
| CMS UX | Autosave drafts, unsaved guard, auth-gated draft preview, revision list + restore (existing `WebsiteRevision`) |
| Production | Error / not-found / global-error; `/api/health`; structured `websiteLog`; maintenance via env + `WebsiteSetting` |

Public loaders remain **publish-only**. Draft preview is admin-only under `/admin/website/preview/**` and does not change ADR-032.

---

## 2. Files added

| Path | Role |
|------|------|
| `components/website/website-image.tsx` | `next/image` wrapper (lazy, sizes, WebP/AVIF via Next) |
| `components/website/website-skip-link.tsx` | Skip to main content |
| `components/website/website-maintenance-view.tsx` | Soft maintenance UI |
| `components/website/website-error-fallback.tsx` | Shared 500 UI + logging |
| `components/website/website-not-found-view.tsx` | Branded 404 |
| `components/website-admin/website-revision-history.tsx` | Revision list + restore |
| `components/website-admin/website-unsaved-guard.tsx` | `beforeunload` dirty guard |
| `components/website-admin/website-maintenance-toggle.tsx` | CMS maintenance toggle |
| `lib/website/log.ts` | Structured website logging |
| `lib/website/maintenance-env.ts` | Edge-safe maintenance env helpers |
| `lib/services/website/maintenance.ts` | Env + CMS maintenance resolver |
| `lib/services/website/revisions/queries.ts` | List/get revisions |
| `lib/services/website/revisions/mutations.ts` | Restore revision (append-only) |
| `app/api/health/route.ts` | DB liveness/readiness |
| `app/api/admin/website/revisions/route.ts` | List revisions API |
| `app/api/admin/website/revisions/[id]/restore/route.ts` | Restore API |
| `app/(app)/admin/website/preview/post/[id]/page.tsx` | Draft post preview |
| `app/(app)/admin/website/preview/page/[id]/page.tsx` | Draft page preview |
| `app/(marketing)/error.tsx` | Marketing error boundary |
| `app/(marketing)/not-found.tsx` | Marketing 404 |
| `app/(marketing)/loading.tsx` | Marketing loading skeleton |
| `app/error.tsx` | Root error boundary |
| `app/not-found.tsx` | Root 404 |
| `app/global-error.tsx` | Fatal root error |
| `scripts/website-qa-links.mjs` | Broken-link / route inventory check |
| `docs/features/website/website-sprint-12-report.md` | This report |

---

## 3. Files modified

| Path | Change |
|------|--------|
| `next.config.ts` | Image formats AVIF/WebP, sizes, cache TTL |
| `app/layout.tsx` | Font preload + `adjustFontFallback` |
| `app/globals.css` | Skip link, focus-visible, contrast `--ink-soft` |
| `app/sitemap.ts` | Honors CMS `sitemapInclude`; lastModified |
| `app/robots.ts` | Maintenance disallow; validated disallow list |
| `middleware.ts` | Public `/api/health` |
| `lib/website/seo.ts` | OG/Twitter overrides; richer Organization/WebSite JSON-LD |
| `lib/website/routes.ts` | `/api/health` public |
| `lib/services/website/seo-loader.ts` | CMS OG/Twitter/post SEO; org extras; custom JSON-LD |
| `lib/services/website/index.ts` | New exports |
| `lib/actions/website.ts` | Revision actions + logging |
| `components/website/website-shell.tsx` | Skip link, main id, maintenance gate |
| `components/website/website-cover-placeholder.tsx` | `WebsiteImage` |
| `components/website/gallery-grid.tsx` | `WebsiteImage` |
| `components/website/certificate-card.tsx` | `WebsiteImage` |
| `components/website/website-footer.tsx` | Nav landmarks + focus |
| `components/website/home/home-page-view.tsx` | Org sameAs/logo + custom JSON-LD |
| `components/website/index.ts` | New exports |
| `components/website-admin/website-post-form.tsx` | Autosave, unsaved, preview, revisions |
| `components/website-admin/website-pages-manager.tsx` | Draft preview, unsaved, revisions |
| `components/website-admin/website-posts-manager.tsx` | Draft vs public preview links |
| `app/(app)/admin/website/settings/page.tsx` | Maintenance toggle |
| `app/api/website/media/[id]/route.ts` | Longer cache + Vary |
| `.env.example` | Site URL + maintenance envs |
| `docs/canon/progress.md` | Sprint 12 complete |

**Prisma:** unchanged (revisions + settings already existed).

---

## 4. Performance improvements

- Migrated cover / gallery / certificate images to `next/image` with responsive `sizes` and lazy loading (priority optional for LCP covers).
- Enabled Next image pipeline formats: **AVIF + WebP**.
- Extended public media `Cache-Control` to 7d + long SWR.
- Fonts: `preload` + `adjustFontFallback` on Vazirmatn / JetBrains Mono.
- Marketing route-group `loading.tsx` for perceived performance.
- No ERP client-bundle changes; marketing remains RSC-first with thin client islands.

---

## 5. Accessibility improvements

- Skip link “پرش به محتوای اصلی” → `#main-content` (focusable `<main>`).
- Global `:focus-visible` rings for header, footer, main form controls.
- Footer columns use `<nav aria-label>` + `role="contentinfo"`.
- Slightly darker `--ink-soft` for body contrast on paper backgrounds.
- Existing keyboard patterns (mobile Escape, filters, search) retained.

---

## 6. SEO improvements

- Canonical unchanged (path-based); CMS `canonicalPath` still applied.
- CMS `ogTitle` / `ogDescription` / `twitterTitle` / `twitterDescription` now flow into metadata.
- Default SEO `ogImage` fallback from settings.
- Post SEO resolved by `postId` or `/blog|/news/:slug` path.
- Organization JSON-LD enriched with logo / sameAs / email / phone from settings.
- WebSite JSON-LD includes publisher Organization.
- Custom page `jsonLd` rendered on home when present.
- Sitemap skips posts with `sitemapInclude: false`.
- Robots: ERP/admin/login disallowed; full disallow under env maintenance.

---

## 7. CMS UX improvements

| Feature | Behavior |
|---------|----------|
| Autosave | Edit mode: silent save ~25s after dirty (never force-publishes) |
| Preview draft | `/admin/website/preview/post/[id]` and `.../page/[id]` (CMS ACL) |
| Unsaved warning | `beforeunload` when form dirty |
| Revision history | List last 15 snapshots; restore creates new revision + audit |
| Maintenance toggle | Settings W-07 → `WebsiteSetting.maintenanceMode` |

---

## 8. Production readiness

- Marketing + root `error.tsx` / `not-found.tsx`; `global-error.tsx`.
- `GET /api/health` — DB ping, maintenance flag, `no-store` (public via middleware + routes).
- `websiteLog` JSON lines for health failures and CMS action errors.
- Maintenance: `WEBSITE_MAINTENANCE_MODE` (hard) and CMS soft toggle; CMS editors bypass soft mode in `WebsiteShell`.

---

## 9. QA results

| Check | Result |
|-------|--------|
| Route inventory `node scripts/website-qa-links.mjs` | Pass (all marketing pages + health/robots/sitemap present) |
| Accessibility (code review) | Skip link, focus rings, landmarks, form focus — implemented |
| Lighthouse | Manual run recommended on staging (lab scores not executed in CI here) |
| Broken links | Static path inventory pass; dynamic CMS slugs depend on published content |
| Robots / sitemap | Code-validated; maintenance robots disallow `/` when env set |

### Optimization checklist

- [x] Images via `next/image` + modern formats  
- [x] Lazy loading below fold  
- [x] Font display swap + preload  
- [x] Media cache headers  
- [x] Canonical + social metadata  
- [x] Organization + WebSite schema  
- [x] Sitemap include flag  
- [x] Skip link + focus visible  
- [x] Error / 404 / health  
- [x] Maintenance mode  
- [x] Draft preview + revisions  
- [ ] Full Lighthouse CI budget (future)  
- [ ] Visual a11y audit with axe in browser (future)

---

## 10. Verification

From `kadoos-portal/` (2026-07-19):

| Check | Result |
|-------|--------|
| `npm run lint` | Pass |
| `npx tsc --noEmit` | Pass |
| `npm run build` | Pass |
| `node scripts/website-qa-links.mjs` | Pass |
| Prisma migrate | **Not required** (no schema change) |

---

## 11. Future recommendations (not Sprint 12)

- Wire Lighthouse CI budgets for marketing routes  
- Image CDN / upload-time WebP variants for large galleries  
- Focus trap + return-focus for mobile nav drawer  
- Rich visual form builder / ESP newsletter (Sprint 11 backlog)  
- Optional CONTENT_EDITOR role (ADR-030 reserved)  
- Do **not** start Sprint 13 in this pass

---

## Stop

Sprint 12 complete. **Do not begin Sprint 13.**
