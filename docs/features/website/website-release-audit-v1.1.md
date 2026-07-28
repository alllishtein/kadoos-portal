# Website Release Audit v1.1

> **Date:** 2026-07-19  
> **Scope:** Website bounded context only (marketing + CMS + CX)  
> **Constraint:** Audit only — no new features; ERP untouched; RBAC not started  
> **Companion:** Sprint reports 6–15 · ADR-015 · ADR-030–035 · `docs/canon/progress.md`

---

## Executive Summary

The Website BC (Sprints 6–15) was audited end-to-end against twenty release checks. **Toolchain is green** (`lint`, `tsc --noEmit`, `build`). **Prisma schema validates** and **all 22 migrations are applied**, including Website migrations through `20260719030000_website_customer_experience`.

Public marketing routes, admin CMS pages (W-00–W-19), public `/api/website/*` handlers, and admin `/api/admin/website/*` handlers form a coherent surface. Architecture constraints hold: CMS-first with static fallback (ADR-032), ERP isolation (ADR-030), blueprint tokens (ADR-015), and CX localStorage-only personalization (ADR-035).

**Release verdict:** **PASS WITH ACCEPTED TECHNICAL DEBT** — ready to close Website Sprint 15 and proceed to a Website milestone freeze document. Remaining items are non-blocking polish / reserved schema / content gaps, not architectural defects.

---

## Audit matrix (1–20)

| # | Check | Result | Notes |
|---|--------|--------|-------|
| 1 | No unfinished TODO/FIXME/HACK | **Pass** | None in Website app/components/lib paths |
| 2 | No debug / accidental console logs | **Pass** | Structured `websiteLog` only; `console.error` in `websiteErrorResponse` for 500s (intentional) |
| 3 | No dead components | **Pass*** | All `components/website*` files referenced; see debt: unused `WebsiteSiteSearchForm` export |
| 4 | No duplicated Website components | **Pass** | Parallel blog/news & sticky/contextual CTAs are intentional, not clones |
| 5 | No unused content files | **Pass** | All 13 `lib/website/*-content.ts` modules referenced by loaders |
| 6 | No broken imports | **Pass** | `tsc --noEmit` clean |
| 7 | No orphan routes | **Pass*** | All `MARKETING_PATHS` resolve; `/services/` & `/projects/` prefixes allow compare + future slugs (no detail pages yet — debt) |
| 8 | No orphan CMS entities | **Pass*** | Runtime entities wired; `WebsiteAuthor` / `WebsiteCategory` schema-reserved without admin CRUD (debt) |
| 9 | No missing translations | **Pass*** | Public UI is fa-hardcoded (product locale); CMS i18n infra ready (`WebsiteLocale` + `translationGroupId`), default `fa` |
| 10 | No missing SEO metadata | **Pass** | Every marketing `page.tsx` uses `buildWebsiteMetadata` / CMS metadata |
| 11 | No broken sitemap entries | **Pass*** | Static + published posts + landings; omits intentional noindex CX routes (favorites/compare) — see debt |
| 12 | No broken menu items | **Pass** | Static nav + CMS menus resolve to existing pages |
| 13 | No broken internal links | **Pass** | Header/footer/nav hrefs verified against App Router pages |
| 14 | Website admin permission checks | **Pass*** | Layout + page gates use `canAccessWebsiteCmsAsync`; APIs use `requireWebsiteActor` + service `assertWebsite*`; capability matrix exists — see debt |
| 15 | Prisma schema consistency | **Pass** | `prisma validate` OK; Website models/relations bidirectional |
| 16 | Pending migration issues | **Pass** | `prisma migrate status`: up to date |
| 17 | Website admin pages | **Pass** | 20 nav modules + 2 preview routes gated |
| 18 | Public pages | **Pass*** | Full marketing set live; privacy/terms still placeholders |
| 19 | Website APIs | **Pass** | 7 public + 17 admin routes; public intake rate-limited where designed |
| 20 | Build / lint / typecheck | **Pass** | All three exit 0 (2026-07-19) |

\* = accepted debt documented below.

---

## Surface inventory

### Public marketing (`app/(marketing)`)

`/`, `/about`, `/services`, `/services/compare`, `/projects`, `/careers`, `/blog`, `/blog/[slug]`, `/news`, `/news/[slug]`, `/faq`, `/contact`, `/consultation`, `/certificates`, `/gallery`, `/downloads`, `/site-search`, `/favorites`, `/privacy`, `/terms`, `/lp/[slug]`, `/forms/[slug]`, `/newsletter/confirm`, `/newsletter/unsubscribe`.

### Admin CMS (`/admin/website`)

W-00 dashboard → W-19 announcements (pages, landing, blog, news, media, menus, SEO, SEO console, settings, forms, leads, campaigns, newsletter, analytics, redirects, QA, locales, members, announcements) + preview routes.

### Public APIs (`/api/website`)

analytics/collect · forms/submit · media/[id] · media/upload · newsletter/subscribe · newsletter/unsubscribe · search/suggest.

### Admin APIs (`/api/admin/website`)

pages · posts · media · menus · forms · leads · campaigns · redirects · revisions · seo · seo-console · settings (all via `requireWebsiteActor` + service asserts).

### Data

- **29 Website Prisma models** (incl. `WebsiteAnnouncement`)
- **6 Website migrations** (`20260718195457` … `20260719030000`)
- Static fallbacks: `lib/website/*-content.ts` + `nav.ts`

---

## Remaining technical debt

| Priority | Item | Impact | Suggested follow-up (not in this audit) |
|----------|------|--------|----------------------------------------|
| P2 | `/privacy` and `/terms` still use `WebsitePlaceholderPage` | Legal content incomplete | CMS SYSTEM pages or editorial copy |
| P2 | `WebsiteAuthor` / `WebsiteCategory` have schema + Zod stubs but no service/admin CRUD | Reserved entities idle | Author/category managers when editorial needs them |
| P2 | No `/services/[slug]` or `/projects/[slug]` detail routes | Prefix allowlisted; catalog is list-only | Optional detail pages if product wants deep links |
| P3 | Sitemap omits `/favorites`, `/services/compare`; published `/forms/*` not in sitemap | Low — CX/util routes often noindex | Add forms if SEO-desired; keep favorites/compare out of index |
| P3 | Basic `WebsiteSiteSearchForm` unused (advanced form is the live UI) | Dead export noise | Remove or rewire later |
| P3 | Marketing shell CMS link uses sync `canAccessWebsiteCms` (SUPER_ADMIN only) | Membership editors rely on ERP nav | Switch shell to async membership-aware check |
| P3 | Dual naming: pages import `canAccessWebsiteCmsAsync as canAccessWebsiteCms` | Maintainability | Rename imports for clarity |
| P3 | `requireWebsiteActor` is session-only (CMS ACL in services) | Correct but easy to misuse | Document / optionally assert CMS access in helper |
| P3 | Capability matrix not enforced on every admin *page* (gate is “has membership”) | Fine-grained caps only in mutations | Optional UI capability hiding |
| P3 | Redundant `/consultation` and `/lp/` checks in `isWebsitePublicPath` | Harmless duplication | Clean allowlist |
| P3 | Anonymous `POST /api/website/media/upload` | Intentional intake; abuse surface | Monitor rate limits / size caps |
| P3 | Multi-language UI strings remain Persian-hardcoded | Expected for fa-first v1.1 | Locale-prefixed routes only if product expands |
| Info | Landing admin is list + link to Pages manager | Thin but functional | Dedicated landing editor UX later |
| Info | Newsletter ESP send remains log placeholder (ADR-033) | Ops expectation | Wire ESP when provider chosen |

**Not debt:** Blog vs news article views, sticky CTA vs contextual CTA, service compare toggle vs view — complementary by design.

---

## Production checklist

Before promoting Website to production traffic:

- [ ] Set `NEXT_PUBLIC_SITE_URL` (or `AUTH_URL`) to the real public origin (avoid `kadoos.example` fallback in sitemap/OG)
- [ ] Confirm `DATABASE_URL` migrations applied in target env (`prisma migrate deploy`)
- [ ] Seed / publish critical SYSTEM pages or accept static fallbacks
- [ ] Replace privacy & terms placeholders with legal copy
- [ ] Configure CDN base URL if used (`WEBSITE_CDN_BASE_URL` / setting)
- [ ] Verify cron/schedule job for `processWebsiteSchedule` if scheduling is used
- [ ] Smoke-test: home, services, blog slug, contact form, newsletter, `/lp/*`, `/forms/*`, admin login → W-00
- [ ] Confirm public analytics collect + search suggest under load / rate limits
- [ ] Confirm storage writable for `website/` namespace
- [ ] robots.txt: maintenance env not accidentally set
- [ ] SUPER_ADMIN + at least one `WebsiteCmsMembership` smoke path
- [ ] Re-run `npm run lint` · `npx tsc --noEmit` · `npm run build` on release candidate

---

## Final Website architecture summary

```
Public visitors
  → app/(marketing) + middleware isWebsitePublicPath
  → loaders (CMS published → static *-content.ts fallback)
  → CX: localStorage favorites/recent/compare + announcements + CTAs
  → /api/website/* (anonymous, rate-limited where designed)

Editors
  → /admin/website/* (requireAuth + canAccessWebsiteCmsAsync)
  → Server Actions /admin APIs → lib/services/website/** (+ assertWebsite*)
  → Prisma Website* models (soft delete, workflow, revisions, i18n keys)

Frozen boundaries
  → No ERP Project as portfolio
  → No ERP /api/search for public site search
  → No ERP Role enum changes (membership is Website-local)
  → ADR-015 presentation tokens unchanged
```

**ADRs in force:** ADR-015, ADR-030, ADR-031, ADR-032, ADR-033, ADR-034, ADR-035.

**Sprints closed:** 6 (CMS foundation) → 15 (customer experience).

---

## Verification evidence (2026-07-19)

| Command | Result |
|---------|--------|
| `npm run lint` | Pass (exit 0) |
| `npx tsc --noEmit` | Pass (exit 0) |
| `npm run build` | Pass (exit 0) |
| `npx prisma validate` | Pass |
| `npx prisma migrate status` | Database schema is up to date (22 migrations) |

---

## Release verdict

| Field | Value |
|-------|--------|
| **Verdict** | **PASS WITH ACCEPTED TECHNICAL DEBT** |
| **Website Sprint 15** | Closed |
| **Website milestone** | Eligible for freeze / handoff documentation |
| **Blockers** | None |
| **ERP** | Unmodified |
| **Do not start** | Sprint 16 · ERP RBAC redesign |

The Website bounded context is release-audited and suitable to treat as the **v1.1 Website feature-complete baseline**, subject to the production checklist and accepted debt above.
