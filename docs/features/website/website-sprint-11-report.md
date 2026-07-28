# Website Sprint 11 Report — Website ↔ ERP Public Intake

> **Status:** Complete  
> **Date:** 2026-07-18  
> **Scope:** Public contact/consultation → Tickets; newsletter; forms CMS; analytics; SEO/security  
> **Constraint:** No ERP redesign; reuse `createTicketInTransaction`; careers stay on `/cooperate`

---

## 1. Goals

Turn the marketing Website into the **public entry point** of the ERP: every public interaction either creates an existing CRM Ticket via ticket services, or stores Website-scoped data (newsletter / analytics) without duplicating business rules.

---

## 2. ERP integrations

| Public flow | Mechanism |
|-------------|-----------|
| **Contact** (`/contact`) | `WebsiteContactForm` → `POST /api/website/forms/submit` → `WebsiteFormSubmission` + `createTicketInTransaction` (`TicketSource.SUPPORT`) |
| **Consultation** (`/consultation`) | Same intake with form slug `consultation` / kind `INQUIRY` |
| **Careers** | UX copy only — still `/cooperate` (no recruitment duplicate) |
| **Intake actor** | `WEBSITE_INTAKE_USER_ID` or first active `SUPER_ADMIN` / `CRM_SUPPORT_AGENT` |

Department select maps `legal` → ticket `legal`; other public labels → `general` (details kept in ticket body). Optional attachments upload to `website/public-intake/` as `WebsiteMedia` IDs in payload.

---

## 3. Forms

- Bootstrap activates `contact`, `consultation`, `newsletter` CMS forms.
- Admin `/admin/website/forms`: create/update, enable/disable, submissions CSV (existing).
- Public APIs under `/api/website/**` (middleware allowlisted).

---

## 4. Analytics

- Model `WebsiteAnalyticsEvent` (page_view, cta_click, form_submit, search, funnel_step, newsletter_subscribe).
- Beacon in `WebsiteShell`; search tracked server-side on `/site-search`.
- Admin dashboard `/admin/website/analytics` (W-11): totals, conversion funnel, top paths, recent events.
- No Google Analytics dependency.

---

## 5. CMS updates

- Newsletter subscribers model + admin `/admin/website/newsletter` (activate/deactivate/delete/CSV).
- Nav entries W-10 / W-11.
- Footer newsletter + consultation CTA.
- Additive migration `20260718220000_website_public_intake`.

---

## 6. SEO

- Canonical already via `buildWebsiteMetadata` / `buildCmsMetadata`.
- `buildFaqPageJsonLd` on FAQ page.
- Article JSON-LD supports optional `image`.
- Organization JSON-LD accepts logo / sameAs.
- Sitemap includes `/consultation`.

---

## 7. Security

- Honeypot field `website_hp` on public forms.
- IP hashing (`hashWebsiteClientIp`) + hourly form / newsletter and per-minute analytics rate limits.
- Public APIs do not return ticket IDs or ERP internals (only `{ submissionId, ticketCreated }`).
- Media upload capped at 5MB under `website/` namespace only.

---

## 8. Performance

- Page views stay Server Components; forms/beacon are thin client islands.
- ISR/static patterns unchanged for content loaders.
- Analytics failures never block intake.

---

## 9. Verification

From `kadoos-portal/` (2026-07-18):

| Check | Result |
|-------|--------|
| `npm run lint` | Pass |
| `npx tsc --noEmit` | Pass |
| `npm run build` | Pass |
| Migration `20260718220000_website_public_intake` | Applied |

---

## 10. Remaining roadmap (not Sprint 11)

- Rich visual form builder (non-JSON)  
- ESP / email provider for newsletter  
- Funnel step instrumentation on more CTAs  
- Map embed / richer attachment gallery in ticket UI  
- Dedicated system intake user seed  
- Sprint 12+ — **not started**

---

## Stop

Sprint 11 complete. **Do not begin Sprint 12.**
