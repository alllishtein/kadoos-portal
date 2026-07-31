# Website Sprint 15 Report — Customer Experience & Personalization

> **Status:** Complete  
> **Date:** 2026-07-19  
> **Scope:** Advanced search, smart recommendations, recently viewed, favorites, service compare, share center, analytics widgets, CMS announcements, contextual CTAs, CWV polish  
> **Constraint:** Architecture frozen; additive Prisma only; ERP isolated; ADR-015/030–034 preserved; **ADR-035** accepted

---

## 1. Architecture

Sprint 15 extends the Website BC into a **customer experience layer** without redesigning CMS publish/fallback or ERP domains.

| Capability | Mechanism |
|------------|-----------|
| Advanced search | Fuzzy + autocomplete API + trending from analytics |
| Recommendations | Tag/overlap scoring across blog/news/services/projects |
| Recently viewed / favorites | First-party `localStorage` (no consent cookies) |
| Service compare | Client selection + `/services/compare` |
| Share center | Web Share + copy + social intents |
| Analytics widgets | Engagement / bounce proxy / rates on W-11 |
| Announcements | `WebsiteAnnouncement` CMS + sticky banner |
| Contextual CTAs | Path-aware band in marketing shell (**suppressed on `/` as of 2026-07-31**; see `homepage-redesign-2026-07-31.md`) |
| CWV | DNS prefetch, media cache headers, existing image pipeline |

---

## 2. Files added (high level)

- Migration `20260719030000_website_customer_experience`
- Services: `public-search.ts`, `recommendations.ts`, `announcements.ts`
- Client storage: `lib/website/cx-storage.ts`, `contextual-cta.ts`
- Public: `/favorites`, `/services/compare`, `/api/website/search/suggest`
- Admin: `/admin/website/announcements` (W-19)
- Components: search advanced, favorites, compare, share, banner, CX tools, recommendations grid
- Docs: ADR-035, this report

---

## 3. Verification

| Check | Result |
|-------|--------|
| Migration `20260719030000_website_customer_experience` | Applied |
| `npm run lint` | Pass |
| `npx tsc --noEmit` | Pass |
| `npm run build` | Pass |

---

## Stop

Sprint 15 complete. **Do not begin Sprint 16.**
