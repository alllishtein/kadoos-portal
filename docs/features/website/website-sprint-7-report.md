# Website Sprint 7 Report — CMS Core Engine (Database + Services)

> **Status:** Complete  
> **Date:** 2026-07-18  
> **Scope:** CMS foundation engine — schema hardening, repositories/queries, admin CRUD APIs, draft/publish workflow, soft delete, slug uniqueness, audit, publish notification hooks  
> **ADR:** ADR-030 (bounded context) · ADR-031 (core engine workflow)  
> **Sources of truth:** Master handoff, Website Design Sprint v1.1, Sprint 1–6 reports

---

## 1. Architecture

Sprint 7 completes the **CMS core engine** on top of the Sprint 6 foundation. Static `lib/website/*.ts` modules remain fallbacks; all new mutability flows through the Website bounded context.

```text
Admin UI / Server Actions / Route Handlers
  → lib/actions/website.ts          (thin)
  → app/api/admin/website/**        (thin)
       → lib/services/website/**
            → Zod (lib/validations/website.ts)
            → repository / queries / mutations / workflow
            → Prisma Website* models
            → AuditModule.WEBSITE (gap dual-write)
            → notifyWebsiteContentPublished (publish only)
```

**Conceptual → Prisma mapping**

| Sprint name | Prisma model |
|-------------|--------------|
| WebsitePage / WebsiteSection | `WebsitePage` / `WebsiteSection` |
| BlogPost / NewsPost | `WebsitePost` + `WebsitePostKind` |
| Category / Tag | `WebsiteCategory` / `WebsiteTag` |
| Media | `WebsiteMedia` |
| Menu / MenuItem | `WebsiteMenu` / `WebsiteMenuItem` |
| SeoMetadata | `WebsiteSeo` |
| RedirectRule | `WebsiteRedirect` |
| WebsiteSetting | `WebsiteSetting` |
| FormSubmission | `WebsiteFormSubmission` |

**Non-goals honored:** no auth/OTP changes; no payroll/finance/recruitment/tickets rewrites; no Elementor builder; no Sprint 8 work.

---

## 2. Database

Additive migration: `prisma/migrations/20260718210000_website_cms_core_engine/`

| Change | Purpose |
|--------|---------|
| `deletedAt` on pages, posts, media, menu items, redirects, forms, categories, tags, authors, submissions | Soft delete |
| `locale` (`default "fa"`) on pages, posts, categories, tags, menus, SEO | Multi-language without redesign |
| `WebsiteFormSubmission` + `WebsiteFormSubmissionStatus` | Public form intake |
| `NotificationEventKey.WEBSITE_CONTENT_PUBLISHED` | Publish notification hook |
| Indexes on `deletedAt` / `locale` | Query performance |

Revisions (`WebsiteRevision`) and `scheduledAt` already existed from Sprint 6 — retained for rollback/scheduling.

Slug uniqueness: DB `@@unique` plus service-layer checks on **active** rows; soft delete rewrites slug/path to free the unique key.

---

## 3. Services

Root: `lib/services/website/`

| Area | Files |
|------|-------|
| Repository | `repository.ts` — includes, `notDeleted`, `softDeletedSlug`, find helpers |
| Workflow | `workflow.ts` — draft/schedule/publish/archive date rules |
| Notify | `notify.ts` — publish-only `safeEmitNotification` |
| Posts | `posts/queries.ts`, `posts/mutations.ts` |
| Pages | `pages/queries.ts`, `pages/mutations.ts` |
| Media | `media/queries.ts`, `media/mutations.ts` |
| Settings / menus / SEO / redirects / forms | `settings/queries.ts`, `settings/mutations.ts` |
| Form submissions | `forms/mutations.ts` |
| Public loaders | `public/content.ts` — filters `deletedAt: null` |
| Bootstrap | `bootstrap.ts` — dashboard counts exclude soft-deleted |

Business rules stay in services (ADR-002/004). No Prisma in React.

---

## 4. APIs

Thin admin CRUD under `/api/admin/website/**` (auth session + service ACL):

| Method | Route |
|--------|-------|
| GET/POST | `/api/admin/website/pages` |
| GET/PATCH/DELETE | `/api/admin/website/pages/[id]` |
| GET/POST | `/api/admin/website/posts` |
| GET/PATCH/PUT/DELETE | `/api/admin/website/posts/[id]` (PUT = status transition) |
| GET/POST | `/api/admin/website/media` |
| GET/DELETE | `/api/admin/website/media/[id]` |
| GET/POST | `/api/admin/website/menus` |
| GET/POST | `/api/admin/website/seo` |
| GET/POST | `/api/admin/website/settings` |
| GET/POST/DELETE | `/api/admin/website/redirects` |
| GET/POST/DELETE | `/api/admin/website/forms` |
| GET/PATCH | `/api/admin/website/forms/[id]/submissions` |

Shared helpers: `lib/api/website.ts` (`requireWebsiteActor`, `websiteErrorResponse`).

---

## 5. Actions

`lib/actions/website.ts` — thin wrappers:

- Bootstrap / dashboard
- Post create / update / publish / transition / soft-delete
- Page upsert / soft-delete / section upsert
- Media register / soft-delete
- Settings, SEO, menus, redirects, forms CRUD
- Form submission update / soft-delete

All revalidate admin + public content paths after mutations.

---

## 6. Validation

`lib/validations/website.ts` — single Zod source:

- Slug, locale, publish status, post create/update/publish
- Page, section, SEO, settings, redirects, menu items, media
- Forms + form submissions
- Category upsert schema reserved for editors

No duplicated validation in UI or route handlers.

---

## 7. Security

- **ACL:** `assertWebsiteCmsAccess` — SUPER_ADMIN only (CONTENT_EDITOR reserved)
- Middleware remains auth-gate only; services re-check role
- Soft delete prevents accidental hard loss of editorial content
- Form submissions store JSON payload only — no secrets/payment; Recruitment `/cooperate` untouched
- Media soft-delete retains storage bytes; explicit `purgeWebsiteMedia` for hard purge
- Publish notifications: IN_APP to other SUPER_ADMINs only (actor excluded)
- Catalog/dispatch/providers unchanged except additive event key + label + catalog entry

---

## 8. CMS Workflow

```text
DRAFT ──► SCHEDULED ──► PUBLISHED ──► ARCHIVED
  ▲                         │
  └──────── unpublish ──────┘
```

1. Create/update validates Zod → slug uniqueness (active rows).
2. `resolvePublishDates` sets `publishedAt` / `scheduledAt`.
3. Status → `PUBLISHED` writes revision + `POST_PUBLISHED`/`PAGE_PUBLISHED` audit.
4. After TX commit → `notifyWebsiteContentPublished` (Option A, fail-open).
5. Soft delete → `deletedAt` + slug rewrite + `ARCHIVED`; public loaders ignore deleted rows.

---

## 9. Future Extensibility

| Capability | Ready without redesign |
|------------|------------------------|
| Revisions / rollback | `WebsiteRevision` snapshots |
| Scheduling | `SCHEDULED` + `scheduledAt` + cron later |
| Multi-language | `locale` columns (`fa` default) |
| CONTENT_EDITOR role | Permissions stub |
| Redirect enforcement | Read `WebsiteRedirect` in middleware/proxy |
| Rich page section editor | `WebsiteSection.data` JSON |
| Media upload UI | `registerWebsiteMedia` + storage namespace |
| Form public POST UI | `createWebsiteFormSubmission` |

---

## 10. Files Created

### Migration / schema

- `prisma/migrations/20260718210000_website_cms_core_engine/migration.sql`

### Services

- `lib/services/website/repository.ts`
- `lib/services/website/workflow.ts`
- `lib/services/website/notify.ts`
- `lib/services/website/posts/queries.ts`
- `lib/services/website/pages/queries.ts`
- `lib/services/website/media/queries.ts`
- `lib/services/website/settings/queries.ts`
- `lib/services/website/forms/mutations.ts`

### API

- `lib/api/website.ts`
- `app/api/admin/website/pages/route.ts`
- `app/api/admin/website/pages/[id]/route.ts`
- `app/api/admin/website/posts/route.ts`
- `app/api/admin/website/posts/[id]/route.ts`
- `app/api/admin/website/media/route.ts`
- `app/api/admin/website/media/[id]/route.ts`
- `app/api/admin/website/menus/route.ts`
- `app/api/admin/website/seo/route.ts`
- `app/api/admin/website/settings/route.ts`
- `app/api/admin/website/redirects/route.ts`
- `app/api/admin/website/forms/route.ts`
- `app/api/admin/website/forms/[id]/submissions/route.ts`

### Docs

- `docs/features/website/website-sprint-7-report.md` (this file)

---

## 11. Files Modified

- `prisma/schema.prisma` — soft delete, locale, FormSubmission, notify enum
- `lib/validations/website.ts` — locale, publish, submissions
- `lib/actions/website.ts` — publish / soft-delete actions
- `lib/services/website/index.ts` — exports
- `lib/services/website/posts/mutations.ts` — soft delete, notify, slug checks
- `lib/services/website/pages/mutations.ts` — soft delete, notify
- `lib/services/website/media/mutations.ts` — soft delete / purge
- `lib/services/website/settings/mutations.ts` — soft delete for menus/redirects/forms
- `lib/services/website/public/content.ts` — exclude deleted
- `lib/services/website/bootstrap.ts` — dashboard counts
- `lib/services/notifications/catalog.ts` — `WEBSITE_CONTENT_PUBLISHED` entry
- `lib/constants/notifications.ts` — event label
- `lib/services/audit/dto.ts` — FormSubmission entity + labels/hrefs
- `docs/architecture/architecture-decisions.md` — ADR-031

---

## 12. Verification

| Check | Status |
|-------|--------|
| Lint (`npm run lint`) | Pass |
| TypeScript (`npx tsc --noEmit`) | Pass |
| Build (`npm run build`) | Pass — `/api/admin/website/**` routes registered |
| Migration | Applied locally + recorded (`website_cms_core_engine`) |

Production: `npx prisma migrate deploy` then optional SUPER_ADMIN bootstrap if not already run.

---

## Explicit non-goals (honored)

- No Sprint 8 work  
- No new marketing brochure pages  
- No Elementor / page-canvas builder  
- No ERP module rewrites beyond additive Website notify enum/catalog/label  
- No Recruitment/auth/finance/payroll/ops/tickets redesign  

---

*End of Sprint 7 report. Stopped after CMS Core Engine.*
