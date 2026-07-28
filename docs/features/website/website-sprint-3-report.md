# Website Sprint 3 Report — Corporate Pages

> **Status:** Complete  
> **Date:** 2026-07-18  
> **Scope:** About (`/about`), Services (`/services`), Projects (`/projects`) only  
> **Sources of truth:** `docs/canon/master-project-handoff.md`, `docs/features/website/website-design-sprint-v1.1.md`, `docs/features/website/website-sprint-1-report.md`, `docs/features/website/website-sprint-2-report.md`

---

## 1. Architecture summary

Sprint 3 delivers the **company core** brochure pages as Server Component compositions over Sprint 1 primitives and Sprint 2 content patterns.

```text
app/(marketing)/about/page.tsx
  → AboutPageView ← lib/website/about-content.ts

app/(marketing)/services/page.tsx
  → ServicesPageView ← lib/website/services-content.ts

app/(marketing)/projects/page.tsx
  → ProjectsPageView ← lib/website/projects-content.ts
       → ProjectsFilterCatalog (client island, static data only)
```

- No ERP, Prisma, services, auth, middleware, dashboard, CRM, or recruitment changes.
- Public portfolio is **editorial static content** — never CRM `Project`.
- Service/project `slug` fields and path helpers are reserved for future `/services/[slug]` and `/projects/[slug]` — **dynamic routes not built**.
- Content modules mirror `home-content.ts` for CMS swap later.

---

## 2. Components created

| Component | Role |
|-----------|------|
| `AboutPageView` | Full About section composition |
| `ServicesPageView` | Services index composition |
| `ProjectsPageView` | Portfolio composition |
| `ProjectsFilterCatalog` | Client filter UI over static portfolio |
| `WebsiteTimeline` | RTL-friendly history timeline |
| `WebsiteServiceCard` | Icon + summary + CTA + slug-ready |
| `WebsiteProjectCard` | Portfolio card + slug-ready |
| `WebsiteStatsGrid` | Shared editorial stats (Home wrapper reuses it) |
| `ServiceIcon` | Blueprint line icons for eight disciplines |

---

## 3. Components reused (Sprint 1–2)

- `WebsiteHero` / `WebsiteCtaGroup`
- `WebsiteSection` / `WebsiteContainer`
- `WebsiteBreadcrumb`
- `WebsiteCard` / `WebsiteButton`
- `WebsiteShell` / header / footer (via marketing layout)
- `buildWebsiteMetadata`
- `HomeStatsGrid` → now thin wrapper over `WebsiteStatsGrid`

---

## 4. Files created

### Lib

- `lib/website/about-content.ts`
- `lib/website/services-content.ts`
- `lib/website/projects-content.ts`

### Components

- `components/website/about/about-page-view.tsx`
- `components/website/services/services-page-view.tsx`
- `components/website/projects/projects-page-view.tsx`
- `components/website/projects/projects-filter-catalog.tsx`
- `components/website/website-timeline.tsx`
- `components/website/website-service-card.tsx`
- `components/website/website-project-card.tsx`
- `components/website/website-stats-grid.tsx`
- `components/website/service-icon.tsx`

### Docs

- `docs/features/website/website-sprint-3-report.md` (this file)

---

## 5. Files modified

- `app/(marketing)/about/page.tsx` — About page
- `app/(marketing)/services/page.tsx` — Services page
- `app/(marketing)/projects/page.tsx` — Projects page
- `components/website/index.ts` — export new views/primitives
- `components/website/home/home-stats-grid.tsx` — reuse shared stats grid

---

## 6. Responsive considerations

- Hero + section rhythm via existing `--hero-min` / `--section-y*` tokens.
- About values: 1 → 2 → 3 columns; philosophy: 1 → 2.
- Services grid: 1 → 2 → 3 → 4 columns.
- Projects featured/catalog: 1 → 2 columns; stats: 2 → 4.
- Filter chips wrap; touch-friendly button heights from Sprint 1.
- Mobile nav unchanged from foundation.

---

## 7. Accessibility considerations

- One `h1` per page (hero); section `h2` / card `h3` hierarchy.
- Breadcrumbs with `aria-label` / `aria-current="page"`.
- Filter group: `role="group"`, `aria-pressed`, `aria-live` count.
- Timeline markers decorative (`aria-hidden`); quote uses `<blockquote>`.
- Focus rings retained on filter chips and `WebsiteButton`.
- Decorative service icons marked `aria-hidden`.
- Contrast: paper/ink and paper-on-blueprint per ADR-015.

---

## 8. SEO considerations

- Per-page `buildWebsiteMetadata` with richer Persian descriptions, canonical paths, `fa_IR` Open Graph.
- Semantic sections; crawlable static copy (filter is progressive enhancement over same data).
- Internal links to `/contact`, `/services`, `/projects`, `/about`, `/cooperate`.
- Stable `slug` fields ready for future detail URLs and CMS SEO fields.

---

## 9. CMS extension strategy

| Content | Current | CMS swap |
|---------|---------|----------|
| About story / timeline / values / philosophy / management / milestones | `about-content.ts` | Replace loader; **keep exported types** |
| Services catalogue + method steps | `services-content.ts` | CMS services collection + order |
| Portfolio + categories + stats | `projects-content.ts` | Website portfolio entity (not ERP Project) |
| Service/project cards | Static `slug` + CTA | Point CTA / card to `/services/[slug]`, `/projects/[slug]` when routes exist |
| Icons | `ServiceIcon` map | Optional CMS icon key → same component map |

---

## 10. Future dynamic routes

| Route | Status |
|-------|--------|
| `/services/[slug]` | **Not built.** Helper `getServiceDetailPath(slug)` + `linkToDetail` flag reserved. |
| `/projects/[slug]` | **Not built.** Helper `getProjectDetailPath(slug)` + `linkToDetail` flag reserved. |

Index CTAs currently go to `/contact` (and related marketing pages). Flip `linkToDetail` / hrefs when detail pages ship.

---

## 11–13. Verification

| Check | Status |
|-------|--------|
| **Build** (`npm run build`) | Pass — `/about`, `/services`, `/projects` present |
| **Lint** (`npm run lint`) | Pass |
| **TypeScript** (`tsc --noEmit` + build typecheck) | Pass |

Pre-existing Turbopack NFT warning from storage provider tracing remains (unrelated to Website).

---

## Pages delivered

### About — `/about`

1. Hero + breadcrumb  
2. Company story  
3. History timeline  
4. Mission & vision  
5. Core values  
6. Engineering philosophy  
7. Management message  
8. Company milestones  
9. Final CTA  

### Services — `/services`

1. Hero + breadcrumb  
2. Eight service cards (EPC, industrial construction, civil, mechanical, electrical, oil & gas, project management, consulting) — icon, summary, CTA, slug  
3. Method / how we work  
4. Final CTA  

### Projects — `/projects`

1. Hero + breadcrumb  
2. Editorial statistics  
3. Featured projects  
4. Category labels  
5. Static filter UI + project cards  
6. Final CTA  

---

## Explicit non-goals (honored)

- No Blog, News, Contact, FAQ expansion, Careers, Gallery, Certificates, Downloads  
- No CMS / Prisma / services / auth / middleware / ERP module changes  
- No `/services/[slug]` or `/projects/[slug]` dynamic routes  
- No connection between public portfolio and ERP Projects  

---

*End of Sprint 3 report. Stopped after About, Services, and Projects.*
