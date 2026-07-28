# Website Sprint 5 Report — Content Platform & Conversion

> **Status:** Complete  
> **Date:** 2026-07-18  
> **Scope:** Blog, News, public site search, CTA improvements, SEO platform  
> **Sources of truth:** Master handoff, Website Design Sprint v1.1, Sprint 1–4 reports

---

## 1. Architecture

Sprint 5 extends the marketing Website into a **content + discovery + conversion** layer while the ERP/CRM v1.0.0 remains frozen.

```text
lib/website/blog-content.ts      → BlogIndexView / BlogArticleView
lib/website/news-content.ts      → NewsIndexView / NewsArticleView
lib/website/site-search.ts       → SiteSearchPageView (marketing index only)
lib/website/seo.ts               → metadata + JSON-LD + sitemap helpers
lib/website/cta-content.ts       → shared conversion copy
lib/website/pagination.ts        → pagination-ready list helpers

app/(marketing)/blog/            → /blog + /blog/[slug]
app/(marketing)/news/            → /news + /news/[slug]
app/(marketing)/site-search/     → /site-search?q=
app/sitemap.ts                   → /sitemap.xml
app/robots.ts                    → /robots.txt
```

**Rules honored**

- No Prisma / services / auth / ERP module changes.
- Public search **never** calls ERP `/api/search` or `(app)/search`.
- News ≠ Blog ≠ in-app Notifications.
- Static content modules remain CMS-swappable (stable types + loaders).
- Dynamic article routes use `generateStaticParams` + Server Components.
- Client islands limited to sticky CTA (and existing gallery/project filters).

---

## 2. Components

### Created

| Component | Role |
|-----------|------|
| `BlogIndexView` / `BlogArticleView` | Blog list + detail |
| `NewsIndexView` / `NewsArticleView` | News list + detail |
| `SiteSearchPageView` | Public content search UI |
| `WebsiteArticleCard` / `WebsiteArticleBody` / `WebsiteRelatedArticles` | Content cards & body |
| `WebsiteCoverPlaceholder` | Cover media placeholder |
| `WebsitePagination` | Index pagination controls |
| `WebsiteConversionBand` / `WebsiteInlineCta` | Conversion sections |
| `WebsiteStickyCta` | Scroll-reveal sticky CTA bar |
| `WebsiteSiteSearchForm` / `WebsiteSiteSearchResults` | GET search form + results |
| `WebsiteJsonLd` | JSON-LD script helper |

### Reused

`WebsiteHero`, `WebsiteSection`, `WebsiteBreadcrumb`, `WebsiteCard`, `WebsiteButton`, `WebsiteCtaGroup`, `WebsiteShell`, `buildWebsiteMetadata` (extended).

---

## 3. Pages

| Route | Behavior |
|-------|----------|
| `/blog` | Paginated article index (`?page=`) |
| `/blog/[slug]` | Article detail, related posts, article metadata + JSON-LD |
| `/news` | Paginated announcements index |
| `/news/[slug]` | News detail (announcement / project / recruitment / event) |
| `/site-search` | Query `q` over Blog, News, Services, Projects, FAQ |
| `/sitemap.xml` | Static marketing + article URLs |
| `/robots.txt` | Allow public site; disallow ERP-ish paths; sitemap link |

**CTA improvements**

- Footer conversion band (cooperate + contact)
- Sticky CTA on Blog, News, Careers, Services
- Inline CTAs at end of articles
- Shared `cta-content.ts` for consistent copy
- Home news teasers now deep-link to `/news/[slug]`
- Home Organization + WebSite JSON-LD (incl. SearchAction → `/site-search`)

---

## 4. Files created

### Lib

- `lib/website/blog-content.ts`
- `lib/website/news-content.ts`
- `lib/website/site-search.ts`
- `lib/website/pagination.ts`
- `lib/website/cta-content.ts`

### Components

- `components/website/blog/blog-index-view.tsx`
- `components/website/blog/blog-article-view.tsx`
- `components/website/news/news-index-view.tsx`
- `components/website/news/news-article-view.tsx`
- `components/website/search/site-search-page-view.tsx`
- `components/website/website-article-card.tsx`
- `components/website/website-cover-placeholder.tsx`
- `components/website/website-pagination.tsx`
- `components/website/website-conversion-band.tsx`
- `components/website/website-sticky-cta.tsx`
- `components/website/website-site-search.tsx`
- `components/website/website-json-ld.tsx`

### Routes / SEO

- `app/(marketing)/blog/page.tsx`
- `app/(marketing)/blog/[slug]/page.tsx`
- `app/(marketing)/news/page.tsx`
- `app/(marketing)/news/[slug]/page.tsx`
- `app/(marketing)/site-search/page.tsx`
- `app/sitemap.ts`
- `app/robots.ts`

### Docs

- `docs/features/website/website-sprint-5-report.md` (this file)

---

## 5. Files modified

- `lib/website/seo.ts` — OG/Twitter/robots/canonical helpers, JSON-LD builders, sitemap entry list, origin helpers
- `app/layout.tsx` — `metadataBase`, default OG/Twitter/robots
- `components/website/index.ts` — Sprint 5 exports
- `components/website/website-footer.tsx` — footer conversion CTA + site-search link
- `components/website/home/home-page-view.tsx` — JSON-LD + news deep links
- `components/website/services/services-page-view.tsx` — sticky CTA
- `components/website/careers/careers-page-view.tsx` — sticky CTA

---

## 6. SEO

- Per-page `buildWebsiteMetadata()` with Persian titles/descriptions
- Canonical paths; `metadataBase` for absolute URL resolution
- Open Graph (`fa_IR`) + Twitter cards
- Article pages: `type: "article"`, `publishedTime`, authors, tags
- JSON-LD: Organization, WebSite (+ SearchAction), BreadcrumbList, Article
- `robots.txt` + `sitemap.xml` (sitemap-ready for CMS slug expansion)
- Public search indexed as low-priority sitemap entry

Origin resolution: `NEXT_PUBLIC_SITE_URL` → `AUTH_URL` → `NEXTAUTH_URL` → fallback `https://kadoos.example`.

---

## 7. Performance

- Blog/News indexes and details are Server Components
- `generateStaticParams` for known article slugs
- Search is server-side over an in-memory static index (no client fetch library)
- Sticky CTA is a small client island only
- No new ERP client bundles; no Prisma/Zod on marketing client graph
- Cover placeholders use reserved aspect ratios to reduce layout shift

---

## 8. Accessibility

- Semantic `h1` / section headings on indexes and articles
- Breadcrumbs with `aria-current`
- Search form: `role="search"`, labeled input, `aria-live` result counts
- Sticky CTA uses `aria-hidden` when not visible
- Cover placeholders expose `aria-label`
- Keyboard-focusable controls retain Sprint 1 focus rings

---

## 9. Future CMS integration

| Area | Swap path |
|------|-----------|
| Blog / News articles | Replace content modules; keep `BlogArticle` / `NewsArticle` shapes |
| Related posts | Resolve by slug from CMS relations |
| Search index | Rebuild `buildWebsiteSearchIndex()` from published CMS entities |
| Pagination | Already driven by `paginateItems` + `?page=` |
| Covers / OG images | Populate `cover` URL + `images` in metadata |
| Sitemap | Append published CMS slugs to `app/sitemap.ts` |
| CTA copy | Edit `cta-content.ts` or CMS site settings |

---

## 10. Verification

| Check | Status |
|-------|--------|
| **Lint** (`npm run lint`) | Pass |
| **TypeScript** (`tsc --noEmit` + build) | Pass |
| **Build** (`npm run build`) | Pass — `/blog`, `/blog/[slug]`, `/news`, `/news/[slug]`, `/site-search`, `/sitemap.xml`, `/robots.txt` present |

Pre-existing Turbopack NFT storage warning remains (unrelated).

---

## Explicit non-goals (honored)

- No Sprint 6 work  
- No CMS admin UI / Prisma / services / auth changes  
- No ERP Global Search integration  
- No contact form backend  
- No private storage for media  

---

*End of Sprint 5 report. Stopped after Content Platform & Conversion.*
