# Website Sprint 4 Report — Company Trust & Conversion Pages

> **Status:** Complete  
> **Date:** 2026-07-18  
> **Scope:** Careers, Contact, FAQ, Certificates, Gallery, Downloads  
> **Sources of truth:** `docs/canon/master-project-handoff.md`, `docs/features/website/website-design-sprint-v1.1.md`, Sprint 1–3 reports, `docs/canon/project-spec.md`, `docs/canon/progress.md`, `docs/architecture/architecture-decisions.md`

---

## 1. Executive Summary

Sprint 4 delivers the **trust and conversion** marketing surfaces that sit between company core pages (Sprint 3) and later content/CMS work. Visitors can evaluate culture and credentials, find answers, browse media placeholders, and convert to existing `/cooperate` or informational contact paths — without touching frozen ERP/CRM modules, Prisma, services, auth, or recruitment workflow logic.

All six pages follow the established Website architecture: thin route files → page views → structured content in `lib/website/*-content.ts`.

---

## 2. Pages Delivered

| Route | Purpose | Key sections |
|-------|---------|--------------|
| `/careers` | Talent marketing hub | Why Kadoos, culture, benefits, recruitment process, CTA → `/cooperate` (form not duplicated) |
| `/contact` | Public inquiry orientation | Office info, contact methods, pathway cards, hours, map placeholder, CTAs to services/cooperate |
| `/faq` | Self-serve answers | Grouped categories: Company, Services, Recruitment, Projects, General |
| `/certificates` | Public credentials | Title, issuer, year, thumbnail placeholder, download placeholder |
| `/gallery` | Engineering visuals | Categories Projects / Construction / Team / Events + filter grid |
| `/downloads` | Public file teasers | Profile, catalogs, certificates, brochures, documents — cards only |

**Explicitly not built:** Blog, News, CMS, dynamic routes, backend forms, storage integration, public search, ERP wiring.

---

## 3. Architecture

```text
app/(marketing)/{careers|contact|faq|certificates|gallery|downloads}/page.tsx
  → *PageView (Server Components)
       ← lib/website/*-content.ts (static, CMS-ready)
       → reusable website components
       → GalleryGrid (client island for static category filter only)
```

- Marketing chrome via existing `WebsiteShell` / `(marketing)` layout.
- Recruitment capture remains `/cooperate` only.
- Certificates/Downloads/Gallery use **placeholders** — no private storage, no ERP files.
- Contact has **no form backend** (design-sprint Phase 4 follow-up).

---

## 4. Components Created

| Component | Role |
|-----------|------|
| `CareersPageView` | Careers composition |
| `ContactPageView` | Contact composition |
| `FaqPageView` | Grouped FAQ composition |
| `CertificatesPageView` | Certificates composition |
| `GalleryPageView` | Gallery composition |
| `DownloadsPageView` | Downloads composition |
| `WebsiteFaq` | Accessible native `<details>` accordion |
| `CareerBenefitCard` | Benefit teaser card |
| `RecruitmentTimeline` | Process steps (marketing only) |
| `ContactCard` | Inquiry pathway card |
| `CertificateCard` | Credential card + placeholders |
| `DownloadCard` | Download teaser + disabled CTA until URL exists |
| `GalleryGrid` | Client filter + figure placeholders |

---

## 5. Components Reused

- `WebsiteHero` / `WebsiteCtaGroup`
- `WebsiteSection` / `WebsiteContainer`
- `WebsiteBreadcrumb`
- `WebsiteCard` / `WebsiteButton`
- `WebsiteShell` (layout)
- `buildWebsiteMetadata`
- `HomeFaqAccordion` → now thin wrapper over `WebsiteFaq`

---

## 6. Files Created

### Lib

- `lib/website/careers-content.ts`
- `lib/website/contact-content.ts`
- `lib/website/faq-content.ts`
- `lib/website/certificates-content.ts`
- `lib/website/gallery-content.ts`
- `lib/website/downloads-content.ts`

### Components

- `components/website/careers/careers-page-view.tsx`
- `components/website/contact/contact-page-view.tsx`
- `components/website/faq/faq-page-view.tsx`
- `components/website/certificates/certificates-page-view.tsx`
- `components/website/gallery/gallery-page-view.tsx`
- `components/website/downloads/downloads-page-view.tsx`
- `components/website/website-faq.tsx`
- `components/website/career-benefit-card.tsx`
- `components/website/recruitment-timeline.tsx`
- `components/website/contact-card.tsx`
- `components/website/certificate-card.tsx`
- `components/website/download-card.tsx`
- `components/website/gallery-grid.tsx`

### Docs

- `docs/features/website/website-sprint-4-report.md` (this file)

---

## 7. Files Modified

- `app/(marketing)/careers/page.tsx`
- `app/(marketing)/contact/page.tsx`
- `app/(marketing)/faq/page.tsx`
- `app/(marketing)/certificates/page.tsx`
- `app/(marketing)/gallery/page.tsx`
- `app/(marketing)/downloads/page.tsx`
- `components/website/index.ts` — export Sprint 4 views/primitives
- `components/website/home/home-faq-accordion.tsx` — reuse `WebsiteFaq`

---

## 8. Accessibility

- One `h1` per page (hero); section `h2` / card `h3` hierarchy.
- Breadcrumbs with `aria-label` / `aria-current`.
- FAQ: native `<details>` / `<summary>` (keyboard + SR friendly).
- Gallery filter: `role="group"`, `aria-pressed`, `aria-live` counts.
- Map / thumbnails: `role="img"` or `aria-hidden` decorative placeholders with Persian labels.
- Disabled download buttons include `aria-label` explaining “به‌زودی”.
- Focus rings on filter chips and `WebsiteButton`.
- Contrast via ADR-015 paper/ink/blueprint tokens.

---

## 9. Responsive Design

- Shared `--hero-min` / `--section-y*` rhythm; no fixed desktop-only widths.
- Careers why: 1 → 2 → 4; benefits: 1 → 2 → 3; process: 1 → 2 → 5.
- Contact methods: 1 → 2; pathway cards: 1 → 3.
- Certificates: 1 → 2 → 3; Gallery: 1 → 2 → 3; Downloads: 1 → 2.
- Filter chips wrap; touch-friendly control heights from Sprint 1.
- Aspect-ratio placeholders reserve space to avoid layout shift when media arrives later.

---

## 10. SEO

- Every page uses `buildWebsiteMetadata()` with Persian title/description, canonical `path`, and Open Graph (`fa_IR`).
- Semantic sections and crawlable static copy (gallery filter is progressive enhancement).
- Internal links to `/cooperate`, `/services`, `/projects`, `/about`, `/contact`, `/faq`, `/certificates`, `/downloads`.

---

## 11. CMS Readiness

| Module | Swap strategy |
|--------|----------------|
| Careers / Contact / FAQ / Certificates / Gallery / Downloads content | Replace `lib/website/*-content.ts` loaders; **keep exported types** |
| Certificate / Download `href` | Populate public asset URLs from CMS media library (never private storage) |
| Gallery items | Replace placeholders with public images + retain `alt` / category |
| FAQ categories | CMS FAQ collection grouped by `FaqCategoryId` |
| Contact office / methods / hours | CMS site settings |
| Download size / updated labels | CMS file metadata (Jalali display) |

---

## 12. Verification (Build / Lint / TypeScript)

| Check | Status |
|-------|--------|
| **Lint** (`npm run lint`) | Pass |
| **TypeScript** (`tsc --noEmit` + build typecheck) | Pass |
| **Build** (`npm run build`) | Pass — `/careers`, `/contact`, `/faq`, `/certificates`, `/gallery`, `/downloads` present |

Pre-existing Turbopack NFT warning from storage provider tracing remains (unrelated to Website).

---

## 13. Future Extensions

| Extension | Notes |
|-----------|--------|
| Contact inquiry form | Thin action + service + ADR (design sprint Phase 4); not started |
| Public media / downloads | Dedicated public asset store — separate from recruitment/payslip private root |
| Certificate PDF verify | Link real public files; optional verification CTA already points to `/contact` |
| Gallery lightbox | Optional enhancement; keep captions/alt mandatory |
| Blog / News | Deferred to later website sprint (out of Sprint 4 scope) |
| Privacy / Terms copy | Still placeholders from Sprint 1 |
| `/site-search` | Public content index — not ERP `/api/search` |

---

## Explicit non-goals (honored)

- No Blog / News / CMS / dynamic detail routes  
- No Prisma, services, auth, dashboard, recruitment workflow, CRM, finance, payroll, operations, notifications changes  
- No backend contact form, no storage integration, no ERP Project/file coupling  
- Did **not** start Sprint 5  

---

*End of Sprint 4 report. Stopped after Careers, Contact, FAQ, Certificates, Gallery, and Downloads.*
