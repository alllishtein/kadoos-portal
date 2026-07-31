# Website Sprint 2 Report — Home Page

> **Status:** Complete  
> **Date:** 2026-07-18  
> **Scope:** Home page (`/`) only — static content, Sprint 1 primitives  
> **Sources of truth:** `docs/canon/master-project-handoff.md`, `docs/features/website/website-design-sprint-v1.1.md`, `docs/features/website/website-sprint-1-report.md`

---

## 1. Architecture summary

Home is a **Server Component composition** over Sprint 1 marketing primitives.

```text
app/(marketing)/page.tsx
  → HomePageView
       → WebsiteHero + section blocks
       ← data from lib/website/home-content.ts (static, CMS-ready)
```

- No ERP, Prisma, services, auth, or recruitment logic changes.
- Recruitment CTAs deep-link to existing `/cooperate` (and `/careers` for education).
- Portfolio/news/stats are **editorial static data**, not ERP `Project` / dashboard KPIs.
- FAQ uses native `<details>` (no client JS).

---

## 2. Components created

| Component | Role |
|-----------|------|
| `HomePageView` | Full Home section composition |
| `HomeHeroBlueprintArt` | SVG blueprint atmosphere for hero |
| `HomeStatsGrid` | Editorial metrics strip |
| `HomeFaqAccordion` | FAQ preview disclosures |

---

## 3. Components reused (Sprint 1)

- `WebsiteHero` / `WebsiteCtaGroup`
- `WebsiteSection`
- `WebsiteContainer` (via sections)
- `WebsiteCard`
- `WebsiteButton`
- `WebsiteShell` / header / footer (via marketing layout)
- `buildWebsiteMetadata`

---

## 4. Files created

- `lib/website/home-content.ts`
- `components/website/home/home-page-view.tsx`
- `components/website/home/home-hero-blueprint-art.tsx`
- `components/website/home/home-stats-grid.tsx`
- `components/website/home/home-faq-accordion.tsx`
- `docs/features/website/website-sprint-2-report.md` (this file)

---

## 5. Files modified

- `app/(marketing)/page.tsx` — Sprint 2 Home
- `components/website/index.ts` — export `HomePageView`
- `app/globals.css` — FAQ disclosure marker reset

---

## 6. Responsive considerations

- Hero min-height via `--hero-min`; typography uses clamp scales.
- Stats: 2 → 3 → 5 columns.
- Services: 1 → 2 → 3 columns; projects: 1 → 2; news: 1 → 3.
- CTA groups wrap; touch-friendly button heights from Sprint 1.
- Mobile nav unchanged from foundation.

---

## 7. Accessibility considerations

- One `h1` in hero (engineering headline); section `h2` / card `h3` hierarchy.
- FAQ: native `<details>` / `<summary>` (keyboard + screen reader friendly).
- Decorative SVG marked `aria-hidden`.
- Contrast: paper/ink and paper-on-blueprint per ADR-015 tokens.
- Focus rings retained on `WebsiteButton`.
- Stats animation omitted in favor of static numbers (clear for AT / reduced-motion).

---

## 8. SEO considerations

- `buildWebsiteMetadata` with title «خانه», richer description, `path: "/"`, Open Graph locale `fa_IR`.
- Semantic landmarks via sections; crawlable static copy (no client-only content).
- Internal links to `/cooperate`, `/about`, `/services`, `/projects`, `/news`, `/faq`, `/contact`, `/careers`.

---

## 9. Future CMS extension points

| Content | Current | CMS swap |
|---------|---------|----------|
| Hero / intro / stats / services / projects / why / news / FAQ / CTAs | `lib/website/home-content.ts` | Replace module with service/loader; **keep exported types** |
| Service/project cards | Link to index routes | Point `href` to `/services/[slug]`, `/projects/[slug]` when those pages exist |
| News | Static teasers → `/news` | Load latest published posts |
| Stats | Editorial constants | CMS “site metrics” fields (still not ERP KPIs) |
| Hero media | SVG art | Optional CMS image while keeping blueprint fallback |

---

## 10–12. Verification

| Check | Status |
|-------|--------|
| **Build** (`npm run build`) | Pass |
| **Lint** (`npm run lint`) | Pass |
| **TypeScript** (`npx tsc --noEmit` + build typecheck) | Pass |

---

## Sections delivered (order)

1. Hero — brand-first, signal CTA → `/cooperate`, secondary → `/about`, blueprint art  
2. Company introduction — who / mission / vision  
3. Statistics — years, projects, engineers, customers, provinces  
4. Services preview — 6 cards → `/services`  
5. Featured projects — 4 static cards → `/projects` (not ERP)  
6. Why Choose Kadoos — six strengths  
7. Recruitment CTA — `/cooperate` (+ `/careers`)  
8. Latest news preview — 3 static cards  
9. FAQ preview — accordion  
10. Final CTA — contact / cooperate / about  

> **Update 2026-07-31:** Home render lean-up — see `docs/features/website/homepage-redesign-2026-07-31.md`. Live order is Hero → intro strip (`description` only) → Stats → Services → Projects → Recruitment. Gallery / why / FAQ / news / final CTA / personalization are not rendered; CMS section keys remain.
---

## Explicit non-goals (honored)

- No About / Services / Blog / Contact / CMS implementation  
- No Prisma, services, auth, dashboard, or recruitment logic changes  
- No mock APIs  

---

*End of Sprint 2 report. Stopped after Home Page.*
