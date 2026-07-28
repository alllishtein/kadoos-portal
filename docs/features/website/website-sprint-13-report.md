# Website Sprint 13 Report — Marketing Automation, Lead Management & Personalization

> **Status:** Complete  
> **Date:** 2026-07-19  
> **Scope:** Leads, landing pages, campaigns/UTM, CTA analytics, advanced forms, newsletter double opt-in, SEO console, analytics enrichment, personalization  
> **Constraint:** Architecture frozen; additive Prisma only; ERP only via existing ticket intake; ADR-030/031/032 preserved; **ADR-033** accepted

---

## 1. Architecture

Sprint 13 extends the **Website** bounded context into a marketing platform without redesigning ERP domains.

| Capability | Mechanism |
|------------|-----------|
| Leads | `WebsiteLead` + status/source enums; soft `ticketId` / `formSubmissionId` |
| Landing pages | `WebsitePage.pageKind=LANDING` → public `/lp/:slug` |
| Campaigns | `WebsiteCampaign` + UTM fields; attribution on leads/events |
| CTA tracking | Existing `WebsiteAnalyticsEvent` (`cta_click`) + dashboard aggregations |
| Forms | Extended `thankYouPath`, `webhookUrl` (placeholder), `createTicket` |
| Newsletter | Double opt-in tokens, unsubscribe route, segments, template placeholders |
| Search Console | `WebsiteSeoIssue` scan + `WebsiteNotFoundHit` monitor |
| Personalization | Server recommendations + `localStorage` visit counter (no consent cookies) |

ERP Ticket creation remains **only** through `createTicketInTransaction` in website intake.

---

## 2. Files added (high level)

- Prisma migration `20260719010000_website_marketing_automation`
- Services: `leads.ts`, `campaigns.ts`, `seo-console.ts`, `landing-loader.ts`, `personalization.ts`
- Admin: `/admin/website/leads|campaigns|landing|seo-console`
- Public: `/lp/[slug]`, `/newsletter/confirm`, `/newsletter/unsubscribe`
- APIs: admin leads/campaigns/seo-console; public newsletter unsubscribe
- Components: leads/campaigns managers, SEO console panel, personalization band, unsubscribe form
- Docs: ADR-033, this report

---

## 3. Files modified

- `prisma/schema.prisma` — additive models/enums/fields
- Intake → creates WebsiteLead + respects form `createTicket`
- Newsletter → double opt-in flow
- Analytics dashboard → leads funnel, CTA, searches, downloads, growth
- Pages manager → `pageKind` SYSTEM/LANDING
- Sitemap → published landings
- Routes/middleware allowlist → `/lp/*`, newsletter paths
- Admin nav W-12–W-15
- Audit DTO labels/hrefs for Lead/Campaign

---

## 4. Lead Management

Statuses: NEW → CONTACTED → QUALIFIED → PROPOSAL → WON / LOST / SPAM  

Sources: CONTACT, CONSULTATION, NEWSLETTER, LANDING_PAGE, CAMPAIGN, MANUAL  

Public contact/consultation/newsletter flows create leads; CMS can create MANUAL leads and update status.

---

## 5. Landing Page Builder

Unlimited landings via CMS pages with `pageKind=LANDING`, sections JSON (hero/CTA/etc.), SEO, publish schedule — same ADR-031 workflow. Public URL `/lp/:slug`.

---

## 6. Campaign System

Campaign CRUD with UTM fields, campaign URL builder, lead counts, soft stats from analytics + leads.

---

## 7. CTA Tracking

`cta_click` events continue via beacon/collect API; analytics dashboard shows top CTAs, conversion rates, and optional `userId` in metadata when provided (no new cookie).

---

## 8. Advanced Forms

Form model gains thank-you path, webhook URL placeholder (logged/not dispatched), and optional ticket creation for CUSTOM forms. Submissions still create `WebsiteFormSubmission`; CONTACT/INQUIRY still create tickets via existing services.

---

## 9. Newsletter

- Subscribe → pending confirm + confirm token (email queued as structured log / ESP placeholder)
- `/newsletter/confirm?token=`
- `/newsletter/unsubscribe`
- Segment field + admin list/export path unchanged (list API)

---

## 10. Search Console

Admin scan for missing meta, duplicate titles, missing alt; 404 hit aggregation on marketing `not-found`.

---

## 11. Analytics Improvements

Counters from existing analytics service + lead tables: traffic, popular paths, CTA performance, lead funnel, search queries, downloads, newsletter growth. No ERP Dashboard changes; no chart library added (tabular/rate UI).

---

## 12. Personalization

Homepage band: recommended articles, related services, dynamic CTA. Returning visitor via `localStorage` visit count; campaign visitor via `utm_campaign` query. No AI. No consent cookies.

---

## 13. Performance

RSC-first retained; personalization is a thin client island; no heavy chart JS.

---

## 14. Verification

| Check | Result |
|-------|--------|
| `npm run lint` | Pass |
| `npx tsc --noEmit` | Pass |
| `npm run build` | Pass |
| Migration `20260719010000_website_marketing_automation` | Applied |

---

## 15. Future recommendations (not Sprint 13)

- Wire real ESP for confirm/welcome emails  
- Dispatch webhook on form submit  
- Richer visual landing section editor  
- Focused campaign URL analytics join on metadata.campaignId  
- Do **not** start Sprint 14 in this pass

---

## Stop

Sprint 13 complete. **Do not begin Sprint 14.**
