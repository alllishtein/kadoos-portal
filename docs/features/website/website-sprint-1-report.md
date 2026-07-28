# Website Sprint 1 Report — Foundation

> **Status:** Complete  
> **Date:** 2026-07-18  
> **Scope:** Infrastructure only — no full page content, no ERP changes  
> **Sources of truth:** `docs/canon/master-project-handoff.md`, `docs/features/website/website-design-sprint-v1.1.md`

---

## Summary

Sprint 1 delivered the public Website **foundation**: marketing route group, shared chrome (header / footer / mobile nav), design-token extensions (ADR-015), UI primitives, SEO helpers, middleware public-path expansion, and placeholder pages. `/login` and `/cooperate` flows are unchanged; they now sit inside marketing chrome.

Root `/` is a marketing Home foundation shell (not the full Home content sprint).

---

## Architecture changes

| Change | Detail |
|--------|--------|
| **New route group** | `app/(marketing)/` — public brochure routes with `WebsiteShell` |
| **Public chrome** | `(public)/` layout now uses `WebsiteShell` instead of the old narrow “INTERNAL PORTAL” header/footer |
| **Login layout** | `app/(public)/login/layout.tsx` — SheetFrame only (page logic untouched) |
| **Cooperate layout** | Nested header/footer removed; SheetFrame only; parent supplies chrome (fixes prior double-chrome nesting) |
| **Root `/`** | Removed redirect-to-login `app/page.tsx`; Home lives at `(marketing)/page.tsx` |
| **Middleware** | Auth gate unchanged; public allowlist expanded via `isWebsitePublicPath()` |
| **Search paths** | ERP keeps `/search`. Public placeholder is **`/site-search`** (route collision avoided) |
| **ERP** | No Prisma, services, auth OTP, dashboard, CRM, or recruitment logic changes |

```text
Visitor → (marketing) WebsiteShell → pages / placeholders
Visitor → (public) WebsiteShell → /login | /cooperate (existing flows)
Staff   → /login → (app) ERP shell (unchanged)
```

---

## Files created

### Lib

- `lib/website/routes.ts` — public path helpers for middleware
- `lib/website/nav.ts` — primary / more / footer nav config
- `lib/website/seo.ts` — `buildWebsiteMetadata()` helper

### Components (`components/website/`)

- `website-shell.tsx` — async shell (session-aware header + footer)
- `website-header.tsx` — desktop nav, more menu, mobile drawer, portal/login
- `website-footer.tsx` — four-column public footer
- `website-container.tsx`
- `website-section.tsx`
- `website-hero.tsx` (+ `WebsiteCtaGroup`)
- `website-button.tsx` — marketing variants (`primary`, `secondary`, `ghost`, `signal`, `portal`)
- `website-card.tsx`
- `website-breadcrumb.tsx`
- `website-placeholder-page.tsx`
- `index.ts` — barrel export

### Routes

- `app/(marketing)/layout.tsx`
- `app/(marketing)/page.tsx` — Home foundation shell
- `app/(marketing)/about/page.tsx`
- `app/(marketing)/services/page.tsx`
- `app/(marketing)/projects/page.tsx`
- `app/(marketing)/careers/page.tsx`
- `app/(marketing)/blog/page.tsx`
- `app/(marketing)/news/page.tsx`
- `app/(marketing)/faq/page.tsx`
- `app/(marketing)/contact/page.tsx`
- `app/(marketing)/gallery/page.tsx`
- `app/(marketing)/certificates/page.tsx`
- `app/(marketing)/downloads/page.tsx`
- `app/(marketing)/site-search/page.tsx`
- `app/(marketing)/privacy/page.tsx`
- `app/(marketing)/terms/page.tsx`
- `app/(public)/login/layout.tsx`

### Docs

- `docs/features/website/website-sprint-1-report.md` (this file)

---

## Files modified

- `app/globals.css` — website spacing, typography, motion, blueprint panel, nav/header utilities
- `app/layout.tsx` — root metadata title/description oriented to public + portal
- `app/(public)/layout.tsx` — `WebsiteShell`
- `app/(public)/cooperate/layout.tsx` — SheetFrame only (no duplicate header/footer)
- `middleware.ts` — uses `isWebsitePublicPath`
- `components/layout/public-header.tsx` — deprecated thin alias (wordmark → `/`)
- `components/layout/public-footer.tsx` — deprecated thin alias (“PUBLIC SITE”)

### Files removed

- `app/page.tsx` (login redirect) — replaced by `(marketing)/page.tsx`

---

## Design decisions

1. **Extend ADR-015, don’t replace** — same ink/blueprint/paper/signal tokens; added `--section-y*`, `--site-max`, `--hero-min`, `--motion-*`, display/H1–caption scale.
2. **Separate marketing Button** — `WebsiteButton` does not alter ERP `components/ui/button`.
3. **Cards are opt-in** — `WebsiteCard` for interactive teasers only; hero never uses cards.
4. **ERP search preserved** — public content search path is `/site-search` so `(app)/search` stays authoritative for federated ACL search.
5. **Session on marketing chrome** — soft portal CTA + logout via existing `logoutAction`; no ERP sidebar on public pages.
6. **Cooperate/login untouched** — page components, OTP APIs, recruitment wizard/services unchanged; only layout chrome upgraded.
7. **Home not fully implemented** — foundation hero + three link cards only; full Home content is a later sprint.

---

## Future extension points

| Area | Extension |
|------|-----------|
| Page content | Replace `WebsitePlaceholderPage` per route (About → Contact phases) |
| Home | Full §6 content strategy composition using existing primitives |
| `/services/[slug]`, `/projects/[slug]`, blog/news articles | Dynamic segments under `(marketing)` |
| Public search | Implement content index behind `/site-search` (never ERP `/api/search`) |
| Contact form | New thin service + ADR if persisting inquiries |
| CMS (Phase 5) | `lib/services/website/` + admin UI; nav already data-driven from `lib/website/nav.ts` |
| Media | Public asset store separate from private recruitment/payslip storage |
| SEO | OG images, sitemap.xml, robots.txt in a later polish phase |

---

## Verification

| Check | Result |
|-------|--------|
| **TypeScript** (`npx tsc --noEmit`) | Pass (after `.next` clean) |
| **Lint** (`npm run lint`) | Pass |
| **Build** (`npm run build`) | Pass — marketing + ERP routes listed; `/` and `/site-search` present; `/search` remains ERP |

Pre-existing Turbopack NFT warning from storage provider tracing remains (unrelated to Website).

---

## Explicit non-goals (honored)

- No Prisma / schema changes  
- No service-layer changes  
- No authentication redesign  
- No dashboard / CRM / recruitment business-logic edits  
- No duplicate cooperate wizard  
- No full Home / About / Services content implementation  

---

## Next sprint (not started)

**Home Page implementation** (and/or Phase 2 company pages) — only after this foundation is accepted.

---

*End of Sprint 1 report.*
