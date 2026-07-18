# Website Sprint 9 Report — CMS Integration (Content Becomes Dynamic)

> **Status:** Complete  
> **Date:** 2026-07-18  
> **Scope:** Public marketing site consumes Website CMS with static fallback  
> **Sources of truth:** Master handoff, Website Design Sprint v1.1, Sprints 6–8 reports, ADR-030–032  
> **Constraint:** No ERP/Auth/CRM changes; no UI redesign; no ERP Project coupling

---

## 1. Goal

Make the public website read from CMS (pages, posts, menus, SEO, media) instead of hardcoded `lib/website/*.ts` as the primary source, while keeping those static modules as a **safe fallback** for deploy-day resilience.

---

## 2. Content resolver layer

Public marketing code must use loaders under `lib/services/website/`:

| Loader | Role |
|--------|------|
| `resolve.ts` / `page-loader.ts` | Published page + section helpers |
| `homepage-loader.ts` | Home hero, stats, sections, FAQ, CTA (+ live news teasers) |
| `about-loader.ts` | About mission/vision/timeline/values/management |
| `services-loader.ts` | Services catalogue (editorial) |
| `projects-loader.ts` | Public portfolio (**never** ERP CRM Project) |
| `blog-loader.ts` / `news-loader.ts` | Re-export CMS-first post loaders |
| `menu-loader.ts` | Header + footer menus + social/settings |
| `seo-loader.ts` | `buildCmsMetadata` / `resolvePageSeo` |
| `media-loader.ts` | Public media URL resolver |
| `public/content.ts` | Blog/News list/detail with static fallback |
| `content-seed.ts` + `bootstrap.ts` | Seed home/about/services/projects sections + menus |

---

## 3. Fallback strategy (safe deploy)

Documented and implemented:

1. **Pages / sections** — If published `WebsitePage` or section key is missing → use `lib/website/*-content.ts`.
2. **Menus** — If HEADER / footer menu items empty → use `lib/website/nav.ts`.
3. **SEO** — If page `WebsiteSeo` missing → static `buildWebsiteMetadata` defaults (+ optional `defaultSeo` setting).
4. **Blog / News** — If no published posts of that kind → static article modules (Sprint 6 behavior).
5. **Media** — If no `coverMediaId` → cover placeholder; if media missing/forbidden path → API 404, UI keeps placeholder label.
6. **Static modules are not deleted** while still used as fallback.

Run CMS bootstrap after deploy so sections/menus/posts are seeded without overwriting editor changes.

---

## 4. What became CMS-managed

### Homepage
Hero, intro, stats, services/projects teasers, why, recruitment, news, FAQ preview, CTA via `getHomeContent()`.

### About
Story, timeline, mission/vision, values, philosophy, management message, milestones, CTA via `getAboutContent()`.

### Services
Hero, intro, catalog (title/slug/icon/description/order), method, CTA via `getServicesContent()`.

### Projects portfolio
Categories, stats, featured/catalog intros, catalog items, CTA via `getProjectsContent()` — editorial only.

### Blog / News
Lists, detail, related, sitemap slugs via `public/content` (+ loader aliases). URLs unchanged (`/blog/*`, `/news/*`).

### Navigation
`WebsiteShell` loads `getPublicNavigation` + `getPublicFooterMenus` → header/footer props. Social links from settings.

### SEO
All marketing routes use `generateMetadata` → `buildCmsMetadata({ pageSlug, … })` where a CMS page exists. Article OG images use cover media URLs when present.

### Media
Cover images resolve to `/api/website/media/[id]` (website/ namespace only).

---

## 5. Secondary pages (intentional)

`careers`, `contact`, `faq`, `gallery`, `certificates`, `downloads` keep **static body content** for now (no section seeds in bootstrap). They already:

- Exist as system `WebsitePage` rows (SEO manager)
- Use CMS metadata via `buildCmsMetadata({ pageSlug })`

Full section migration for these pages is deferred (not Sprint 10 scope here — stop after Sprint 9).

---

## 6. Files created / modified (high level)

**Created / extended loaders:** resolve, page/blog/news/menu/seo/home/about/services/projects/media, content-seed, public media route.

**Wired views:** home, about, services, projects; shell/header/footer; site-search (async CMS index); sitemap (async CMS slugs).

**Marketing routes:** `generateMetadata` on home/about/services/projects/blog/news/careers/contact/faq/gallery/certificates/downloads/site-search + article OG images.

**Docs:** this report; ADR-032 in `architecture-decisions.md`.

---

## 7. Non-goals (honored)

- No UI redesign / blueprint identity change
- No Auth, ERP, CRM, Payroll, Finance, Ops, Notifications, or `/search` (ERP) changes
- No connection between public portfolio and ERP Projects

---

## 8. Verification

From `kadoos-portal/` (2026-07-18):

| Check | Result |
|-------|--------|
| `npm run lint` | Pass |
| `npx tsc --noEmit` | Pass |
| `npm run build` | Pass |

(Next.js NFT warning on storage path for public media route is pre-existing pattern; build succeeded.)

---

## 9. Stop

Sprint 9 complete. **Do not begin Sprint 10** in this workstream.
