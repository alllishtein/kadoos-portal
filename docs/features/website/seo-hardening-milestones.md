# Website SEO Hardening — Milestone Plan

> **Status:** M0–M5 COMPLETE (initiative closed 2026-08-10)  
> **Date:** 2026-08-10  
> **Scope:** Public marketing site SEO only (not ERP `/search`, not blog content batch)  
> **Constraint:** No Prisma schema changes; reuse `lib/website/seo.ts` + `seo-loader` + CMS `WebsiteSeo`  
> **Decisions locked:** see Final summary below  
> **ADR:** none (presentation/config hardening — standing middleware allowlist rule in `.cursorrules`)

---

## What already exists (reuse)

| Layer | Status |
|-------|--------|
| `buildWebsiteMetadata` / fixed tab title `مهندسین کادوس` | ✅ |
| CMS `buildCmsMetadata` + admin SEO / SERP preview | ✅ |
| `sitemap.xml` (static + posts + landings + service/project slugs) | ✅ |
| `robots.txt` (+ maintenance disallow) | ✅ |
| JSON-LD: Organization, WebSite+SearchAction, Article, FAQ, Breadcrumb | ✅ on key pages |
| Canonical + OG/Twitter via CMS overrides | ✅ |
| Domain canonical (`.ir` → `.com` at Caddy) | ✅ ops |
| Blog editorial SEO program | ✅ separate track (`blog-editorial-seo.md`) |

---

## Gaps found in Stage 0

1. **Crawl hygiene debt:** `/favorites` and `/services/compare` are indexable and lack `noIndex`, while release audit treated them as intentional noindex CX routes.
2. **`/site-search`:** indexed + in sitemap; query URLs (`?q=`) risk thin/duplicate SERP noise.
3. **Default OG image:** bootstrap `defaultSeo` has `logoUrl` but no `ogImage` → many pages fall back to Twitter `summary` without a share image.
4. **Article JSON-LD:** `dateModified` = `datePublished`; cover image often omitted from Article schema.
5. **Entity schemas missing:** Service / Project detail pages only emit BreadcrumbList (no `Service` / `CreativeWork`).
6. **Sitemap polish:** static entries lack `lastModified`; CX utility routes consistency vs robots.
7. **No automated SEO smoke check** beyond link inventory (`scripts/website-qa-links.mjs`).

---

## Milestones (sequential — do not merge)

### M0 — Audit baseline (docs + live smoke, no product code) · ✅ COMPLETE

**Goal:** Freeze a checklist of what “good” looks like before changing behavior.

- Live-check (local or prod): `/`, `/blog`, one blog slug, `/services`, one service slug, `/robots.txt`, `/sitemap.xml`
- Record: title/description/canonical/robots/OG/JSON-LD presence
- Write findings into this doc’s “M0 results” section
- **Exit:** Checklist filled; no code merges required

#### M0 results (local `npm run dev`, 2026-08-10)

Base: `http://127.0.0.1:3000` (canonical host in HTML resolved to `http://192.168.10.73:3000` via env).

| Route | HTTP | title | robots | canonical | og:image | JSON-LD | Notes |
|-------|------|-------|--------|-----------|----------|---------|-------|
| `/` | 200 | `مهندسین کادوس` | `index, follow` | yes `/` | **NO** | YES | OG title/desc/url OK; Twitter `summary` |
| `/blog` | 200 | brand tab | `index, follow` | yes `/blog` | **NO** | YES | OK list page |
| `/blog/industrial-shed-design-guide` | 200 | brand tab | `index, follow` | yes | **YES** | YES | `og:type=article`, Twitter `summary_large_image` |
| `/favorites` | 200 | brand tab | **`index, follow`** | yes | NO | NO | **Should be noindex** (device-local CX) |
| `/services/compare` | 200 | brand tab | **`index, follow`** | yes | NO | NO | **Should be noindex** |
| `/site-search` | 200 | brand tab | **`index, follow`** | yes | NO | YES | Decide noindex in M1 |
| `/robots.txt` | **307 → `/login`** | — | — | — | — | — | **P0 crawl blocker** |
| `/sitemap.xml` | **307 → `/login`** | — | — | — | — | — | **P0 crawl blocker** |

**Root cause (P0):** `middleware.ts` auth-gates any path not in `isWebsitePublicPath()`. `/robots.txt` and `/sitemap.xml` are missing from that allowlist (same class of bug as PWA manifest/SW incident).

**Code-confirmed (not all live-fetched under compile load):** service/project detail emit Breadcrumb JSON-LD only; Article `dateModified` mirrors publish date; bootstrap `defaultSeo` has no `ogImage`.

**M0 exit:** Checklist filled. Product code unchanged. First item of M1 must unblock robots/sitemap for anonymous crawlers.

### M1 — Crawl hygiene (index/noindex + sitemap/robots) · ✅ COMPLETE

**Goal:** Stop soft/duplicate/personal pages from competing in Google. Unblock crawl files.

#### Part 1 — P0 (before → after)

| Asset | Before (M0) | After (M1) |
|-------|-------------|------------|
| `/robots.txt` | **307 → `/login`** (auth middleware) | **200** `text/plain`, anonymous |
| `/sitemap.xml` | **307 → `/login`** | **200** `application/xml`, anonymous |

**Fix:** `isSeoCrawlAssetPath` in `lib/website/routes.ts` (wired into `isWebsitePublicPath`) + middleware early `next()` + matcher skip — same pattern as PWA `manifest`/`sw.js`. Severity: without this, Googlebot could not read crawl policy or URL inventory at all.

`app/robots.ts` / `app/sitemap.ts` have no auth-dependent logic (confirmed).

#### Part 2 — CX noindex

| Route | robots meta | In sitemap? |
|-------|-------------|-------------|
| `/favorites` | `noindex, follow` | never (was not listed) |
| `/services/compare` | `noindex, follow` | never (was not listed) |
| `/site-search` | `noindex, follow` | **removed** from `getWebsiteSitemapEntries` |

Mechanism: `buildCmsMetadata({ noIndex: true, robotsFollow: true })` via extended `buildWebsiteMetadata` (`robotsFollow` defaults preserve prior `noindex,nofollow` for newsletter/forms).

**Intact:** Homepage / WebSite JSON-LD `SearchAction` still targets `/site-search`.

**Verify (2026-08-10 local):** unauthenticated curl — robots/sitemap 200; three CX pages `noindex, follow`; sitemap omits the three paths; home SearchAction present. `tsc --noEmit` pass · scoped eslint pass · `npm run build` pass.

**Stop:** M2 not started.

### M2 — Metadata & social completeness · ✅ COMPLETE

**Goal:** Every shareable page has description + image + consistent OG.

#### Default OG image

| Before | After |
|--------|--------|
| No site-wide fallback in `buildWebsiteMetadata`; CMS `defaultSeo` only had `logoUrl` (square) | Always resolve images → CMS `defaultSeo.ogImage` → **`/og/default-og.png` (1200×630)** |

Asset: `public/og/default-og.png` via `npx tsx scripts/generate-default-og.ts` (blueprint `#0F2C40` + grid + centered mark + FA/EN site name). **Do not stretch** `kadoos-logo.png` to 1200×630.

Bootstrap `defaultSeo` now seeds `ogImage: "/og/default-og.png"` for new installs; runtime fallback in `buildWebsiteMetadata` covers existing DBs without re-bootstrap.

#### Cover → og:image decision

**Pass cover URL as-is** (`/api/website/media/:id` or public path). No dedicated 1200×630 crop pipeline — none exists in the media stack; crawlers accept native aspect within reason. Pages/posts without a cover use the default OG card.

#### modifiedTime

- Blog/news map Prisma `updatedAt` → `modifiedDateIso`
- `buildWebsiteMetadata` emits `article:modified_time` via `resolveArticleModifiedTime` (later of published vs updated — clamps when editorial `publishedAt` is after write-time `updatedAt`)

#### Twitter parity

One resolution path: same `resolvedImagePaths` → `og:image` and `twitter:image`; card always `summary_large_image`.

**Verify (2026-08-10 local):** home/about → `/og/default-og.png` + matching twitter; covered article → media URL + matching twitter; edited post `field-truth-in-engineering` → `modified_time` strictly after `published_time`. `tsc` · scoped eslint · `npm run build` pass.

**Stop:** M3 not started.

### M3 — Structured data enrichment · ✅ COMPLETE

**Goal:** Richer entity markup without inventing fake reviews/ratings.

#### Route reality (post–Sprint 3)

| Route | State |
|-------|--------|
| `/services/[slug]` | **Built** — `ServiceDetailView` |
| `/projects/[slug]` | **Built** — `ProjectDetailView` |

Schema applied on detail pages (not index-only).

#### JSON-LD added (via existing `WebsiteJsonLd` + `lib/website/seo.ts` builders)

| Page | `@type` | Notes |
|------|---------|--------|
| `/services/[slug]` | `Service` + BreadcrumbList | `provider` Organization; `areaServed` Country `Iran` (firm is IR-based; no fake cities) |
| `/projects/[slug]` | **`CreativeWork`** + BreadcrumbList | No schema.org construction “Project” that fits editorial portfolio; `schema.org/Project` is Organization-shaped. Omit image/`dateCreated` — no cover media; `yearLabel` is Jalali display-only |
| Blog/news article | `Article` completed | `dateModified` via `resolveArticleModifiedTime`; `image` via `resolveSeoImageUrls` (same chain as OG) |

Shared helpers extracted: `resolveSeoImagePaths` / `resolveSeoImageUrls` (used by metadata + Article JSON-LD).

**Not added:** AggregateRating, JobPosting, ContactPage polish, fake dates from Jalali labels.

**Verify (2026-08-10 local):** Service `@type=Service`; project `@type=CreativeWork`; edited article `dateModified` === `article:modified_time` and `image[0]` === `og:image`. Mentally checked against Google Article/Service guidelines (required fields present; optional omitted when unknown). Did **not** run Google Rich Results Test externally. `tsc` · scoped eslint · `npm run build` pass.

**Stop:** M4 not started.

### M4 — On-page consistency + QA script · ✅ COMPLETE

**Goal:** Catch regressions automatically.

#### BreadcrumbList JSON-LD coverage

| Page type | BreadcrumbList | Notes |
|-----------|----------------|--------|
| Home `/` | — (skip) | Org + WebSite only; single-crumb not useful |
| About | ✅ added M4 | |
| Services index | ✅ added M4 | |
| Service detail | ✅ (M3) | |
| Projects index | ✅ added M4 | |
| Project detail | ✅ (M3) | |
| Blog index | ✅ pre-existing | |
| Blog article | ✅ pre-existing | |
| News index | ✅ pre-existing | |
| News article | ✅ pre-existing | |
| Careers | ✅ added M4 | |
| Contact | ✅ added M4 | |
| FAQ | ✅ pre-existing | |
| Certificates | ✅ added M4 | |
| Gallery | ✅ added M4 | |
| Downloads | ✅ added M4 | |
| Privacy / Terms | ✅ added M4 | `LegalPageView` now takes `path` |
| Consultation / site-search | ✅ pre-existing | |

Pattern unchanged: `WebsiteJsonLd` + `buildBreadcrumbJsonLd` (Home > Section [> Detail]).

#### Smoke script

`scripts/verify-seo-smoke.ts`

```bash
npm run build && npm run start
# other terminal:
npx tsx scripts/verify-seo-smoke.ts
# or: SEO_SMOKE_BASE=http://127.0.0.1:3001 npx tsx scripts/verify-seo-smoke.ts
```

Asserts: 200, title, description, canonical, robots, og:image, JSON-LD (where required), anonymous robots.txt/sitemap.xml. Exit non-zero on failure (CI-capable; not wired into CI yet).

**Verify (2026-08-10):** against `next start` :3001 — **12 PASS · 0 FAIL**. `tsc` · scoped eslint · `npm run build` pass.

**Stop:** M5 not started (docs-only closeout is a separate milestone).

### M5 — Docs closeout · ✅ COMPLETE

**Goal:** Canon + feature docs reflect shipped SEO hardening.

- Final summary section (below) consolidates M0–M4
- `docs/canon/progress.md` — single COMPLETE entry
- `docs/README.md` — features index points at this plan
- No new ADR (see Final summary); middleware allowlist checklist strengthened in `.cursorrules`
- **Exit:** Docs match shipped code; initiative closed

---

## Final summary — SEO Hardening M0–M5 COMPLETE

### Before → after (M0 audit vs shipped)

| Concern | Before (M0) | After (M5) |
|---------|-------------|------------|
| `/robots.txt` / `/sitemap.xml` | **P0:** anonymous `307 → /login` | Anonymous **200** (`text/plain` / `application/xml`) |
| `/favorites`, `/services/compare`, `/site-search` | `index, follow` | `noindex, follow`; site-search off sitemap |
| Default `og:image` | Often missing (square logo only in settings) | `/og/default-og.png` 1200×630 (+ CMS override) |
| Article `modified_time` / JSON-LD `dateModified` | Mirrored publish only | `updatedAt` via `resolveArticleModifiedTime` |
| Twitter image | Could diverge / `summary` without image | Same resolution as OG; `summary_large_image` |
| Service / Project JSON-LD | Breadcrumb only | `Service` + `CreativeWork` (+ Breadcrumb) |
| Article JSON-LD image | Often omitted | Same chain as OG (`resolveSeoImageUrls`) |
| BreadcrumbList coverage | Partial (blog/news/faq/…) | All section pages except home (intentional) |
| Regression guard | Manual curls | `scripts/verify-seo-smoke.ts` (12/12 PASS) |

### P0 — crawl discovery blocked (most severe)

Unauthenticated Googlebot could not read crawl policy or URL inventory because middleware auth-gated `/robots.txt` and `/sitemap.xml` the same way as ERP routes (same class as the PWA manifest/`sw.js` incident).

**Fix (M1):** `isSeoCrawlAssetPath` → `isWebsitePublicPath` + middleware early `next()` + matcher skip. Standing rule: any new Next.js file-convention public route must be checked against the public-path allowlist (see `.cursorrules`).

### Locked decisions

| ID | Decision |
|----|----------|
| D1 | `/site-search` → **noindex + remove from sitemap**; WebSite `SearchAction` kept |
| D2 | Default share image → dedicated **1200×630** `/og/default-og.png` (not stretched PWA logo) |
| D3 | Cover → `og:image` / Article `image` **as-is** (no new crop pipeline) |
| D4 | Project entity schema → **`CreativeWork`** (no honest construction `Project` type; omit fake dates/images) |
| D5 | No AggregateRating / fake JobPosting / invented structured-data fields |

### Smoke script (regression)

```bash
npm run build && npm run start
# other terminal:
npx tsx scripts/verify-seo-smoke.ts
# or: SEO_SMOKE_BASE=http://127.0.0.1:3001 npx tsx scripts/verify-seo-smoke.ts
```

Exit non-zero on failure — suitable for a **pre-deploy checklist or future CI** job. **Not wired into CI in this initiative.**

### Milestone rollup

`M0 ✅ → M1 ✅ → M2 ✅ → M3 ✅ → M4 ✅ → M5 ✅` — **SEO Hardening initiative CLOSED.**

---

## Out of scope (separate tracks)

- New blog posts / keyword pillars → `blog-editorial-seo.md`
- Changing fixed browser tab title away from `مهندسین کادوس` (standing convention)
- Google Search Console / Bing webmaster setup (operator)
- English locale / hreflang (CMS locale ready; product is fa-primary)
- Core Web Vitals redesign (Sprint 12 already covered basics)
- Wiring `verify-seo-smoke.ts` into CI (deferred)

---

## Open decisions

| # | Decision | Status |
|---|----------|--------|
| D1–D5 | See Final summary | **Locked** |
| — | Further SEO work | New plan if needed; this initiative is closed |

---

## Suggested order of work

`M0 ✅ → M1 ✅ → M2 ✅ → M3 ✅ → M4 ✅ → M5 ✅` — complete.
