# Website Sprint 10 Report — Finish CMS Migration (Remaining Pages)

> **Status:** Complete  
> **Date:** 2026-07-18  
> **Scope:** Careers, Contact, FAQ, Gallery, Certificates, Downloads → CMS sections + loaders  
> **Sources of truth:** Master handoff, Design Sprint v1.1, Sprints 6–9, ADR-030–032  
> **Constraint:** No ERP/Auth/Prisma redesign; no UI redesign; static fallback retained

---

## 1. Goal

Finish the Website CMS migration so **every marketing page body** is editable from the existing Website admin, using the same loader + section architecture as Home / About / Services / Projects (Sprint 9).

---

## 2. Architecture

Unchanged from ADR-030 / ADR-031 / ADR-032:

- Public pages → `lib/services/website/*-loader.ts`
- Published `WebsitePage` + visible `WebsiteSection` JSON
- Optional `locale` filter (default `fa`) on `loadPublishedPage`
- Media via `media-loader` + `/api/website/media/[id]`
- SEO via existing `buildCmsMetadata` (no sitemap/robots regression)
- Server Components only for page views

---

## 3. CMS migration

| Page | Section keys |
|------|----------------|
| **Careers** | `hero`, `intro`, `culture`, `benefits`, `process`, `cta` |
| **Contact** | `hero`, `office`, `methods`, `departments`, `hours`, `map`, `cta` |
| **FAQ** | `hero`, `categories`, `cta` |
| **Gallery** | `hero`, `albums`, `categories`, `catalog`, `featured`, `cta` |
| **Certificates** | `hero`, `intro`, `groups`, `catalog`, `cta` |
| **Downloads** | `hero`, `categories`, `catalog`, `cta` |

Bootstrap now **publishes** these six pages and **seeds** sections idempotently (never overwrites existing section rows).

---

## 4. Loaders

Created under `lib/services/website/`:

- `careers-loader.ts` → `getCareersContent()`
- `contact-loader.ts` → `getContactContent()`
- `faq-loader.ts` → `getFaqContent()`
- `gallery-loader.ts` → `getGalleryContent()` (+ media resolve)
- `certificates-loader.ts` → `getCertificatesContent()` (+ media resolve)
- `downloads-loader.ts` → `getDownloadsContent()` (+ media resolve)

`content-seed.ts` extended with matching `*_SECTION_SEEDS` and `PAGE_SECTION_SEEDS` entries.

Site search FAQ index now uses `getFaqContent()`.

---

## 5. Admin updates

Extended **existing** Pages CMS only (`/admin/website/pages`):

- New **بخش‌ها** action opens `WebsitePageSectionsEditor`
- Editors can create/update section key, title, sort order, visibility, and JSON `data`
- Uses existing `upsertWebsiteSectionAction` (no second CMS)
- Section `data` validation accepts object **or** array JSON

---

## 6. Fallback strategy

Identical to Sprint 9:

1. CMS published page + section → use CMS JSON  
2. Missing page / empty section → `lib/website/*-content.ts`  
3. Static modules **not deleted**  
4. Missing media → placeholders / disabled download CTAs  

---

## 7. Files changed (high level)

**Loaders / seed / resolve:** six new loaders; `content-seed.ts`; `bootstrap.ts` publish set; `resolve.ts` locale; `index.ts` exports.

**Views:** careers, contact, faq, gallery, certificates, downloads page views → async + loaders.

**Media UX:** gallery grid + certificate card show CMS images when `mediaId` resolves.

**Admin:** `website-page-sections-editor.tsx`; pages manager + admin pages route pass section payloads.

**Search:** `site-search.ts` FAQ from CMS loader.

**Types:** optional `mediaId` / image fields on gallery, certificates, downloads content types.

**Docs:** this report.

---

## 8. Verification

From `kadoos-portal/` (2026-07-18):

| Check | Result |
|-------|--------|
| `npm run lint` | Pass |
| `npx tsc --noEmit` | Pass |
| `npm run build` | Pass |

---

## 9. Remaining work (out of Sprint 10)

- Rich visual section builders (non-JSON) for non-technical editors  
- Dedicated map embed / interactive gallery lightbox  
- Secondary page section seeds for blog/news index heroes (optional)  
- Multi-locale content rows beyond reserved `locale` columns  
- Sprint 11+ product polish — **not started**

---

## 10. Stop

Sprint 10 complete. **Do not begin Sprint 11.**
