# Website Sprint 14 Report — Enterprise Website Experience

> **Status:** Complete  
> **Date:** 2026-07-19  
> **Scope:** Multi-language, advanced media, form builder, editorial workflow, revisions, schedule/expire, responsive preview, Website roles, CDN abstraction, QA dashboard  
> **Constraint:** Architecture frozen; additive Prisma only; ERP isolated; ADR-015/030/031/032/033 preserved; **ADR-034** accepted

---

## 1. Architecture

Sprint 14 adds an **enterprise experience layer** on the existing Website bounded context without redesigning CMS/public resolvers or ERP domains.

| Capability | Mechanism |
|------------|-----------|
| Multi-language | `WebsiteLocale` + `translationGroupId` on pages/posts |
| Advanced media | Tags, alt/caption edit, versioned replace (`WebsiteMediaVersion`) |
| Form builder | Typed field defs + admin builder + public `/forms/:slug` |
| Editorial workflow | `IN_REVIEW` / `APPROVED` + transition rules |
| Revisions | Existing `WebsiteRevision` + restore (statuses extended) |
| Schedule / expire | `expiresAt` + `processWebsiteSchedule` |
| Preview modes | Desktop / tablet / mobile frame |
| Website roles | `WebsiteCmsMembership` + capabilities (not ERP `Role`) |
| CDN | `WEBSITE_CDN_BASE_URL` / setting → `resolveCdnMediaUrl` |
| QA | Admin diagnostics dashboard W-16 |

ERP Ticket creation remains only through existing website intake.

---

## 2. Files added (high level)

- Prisma migration `20260719020000_website_enterprise_experience`
- Services: `i18n.ts`, `cdn.ts`, `schedule.ts`, `qa.ts`, `memberships.ts`, `forms/builder.ts`
- Admin: `/admin/website/qa|locales|members`
- Public: `/forms/[slug]`
- Components: preview frame, QA panel, locales/members managers, form builder, dynamic public form
- Docs: ADR-034, this report

---

## 3. Schema (additive)

- `WebsitePublishStatus`: `IN_REVIEW`, `APPROVED`
- `WebsiteCmsRole` + `WebsiteCmsMembership`
- `WebsiteLocale`
- `WebsiteMedia.version`, `WebsiteMediaTag`, `WebsiteMediaTagOnMedia`, `WebsiteMediaVersion`
- `WebsitePage` / `WebsitePost`: `translationGroupId`, `expiresAt`

---

## 4. Workflow

Draft → In Review → Approved → Scheduled/Published → Archived  

Invalid transitions raise `INVALID_STATE`. Public loaders use `publishedVisibleWhere()` (PUBLISHED + not expired).

---

## 5. Verification

| Check | Result |
|-------|--------|
| Migration `20260719020000_website_enterprise_experience` | Applied |
| `npm run lint` | Pass |
| `npx tsc --noEmit` | Pass |
| `npm run build` | Pass |

---

## 6. Future (not Sprint 14)

- Real CDN provider adapter beyond URL rewrite
- Per-capability UI gating in every CMS control
- Locale-prefixed public routes (`/en/...`)

---

## Stop

Sprint 14 complete. **Do not begin Sprint 15.**
