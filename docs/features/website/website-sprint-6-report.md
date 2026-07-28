# Website Sprint 6 Report — Website CMS Foundation

> **Status:** Complete  
> **Date:** 2026-07-18  
> **Scope:** Website CMS bounded context foundation (schema, services, admin shell, public loaders)  
> **ADR:** ADR-030 — Website CMS bounded context  
> **Sources of truth:** Master handoff, Website Design Sprint v1.1 (§7 CMS vision), Sprint 1–5 reports

---

## 1. Architecture

Sprint 6 introduces an isolated **Website CMS** bounded context so marketing content can become fully manageable from the ERP dashboard without redeploying TypeScript content modules.

```text
Public marketing UI (unchanged composition)
  → lib/services/website/public/content.ts
       → published CMS rows when present
       → else static lib/website/*-content.ts fallback

Admin ERP shell
  → /admin/website/**
       → lib/actions/website.ts
            → lib/services/website/**
                 → Prisma Website* models
                 → AuditModule.WEBSITE gap dual-write
```

**Non-goals honored:** no Elementor-style builder; no Recruitment rewrite; no ERP Global Search reuse; no auth/OTP/finance/payroll/ops/notifications business-logic changes.

---

## 2. Prisma Models

Additive migration: `prisma/migrations/20260718195457_website_cms_foundation/`

| Model | Purpose |
|-------|---------|
| `WebsitePage` | Marketing pages (`home`, `about`, …) with publish status |
| `WebsiteSection` | Section-based page builder payload (`key` + JSON `data`) |
| `WebsitePost` | Blog/News (`WebsitePostKind`) with draft/schedule/publish/archive |
| `WebsiteAuthor` / `WebsiteCategory` / `WebsiteTag` | Editorial taxonomy |
| `WebsitePostTag` / `WebsitePostRelation` | Tags + related articles |
| `WebsiteMedia` | Public media metadata (storage-provider path) |
| `WebsiteMenu` / `WebsiteMenuItem` | Header/footer menus (nested `parentId`) |
| `WebsiteSeo` | Per page/post SEO overrides |
| `WebsiteSetting` | Global key/value settings JSON |
| `WebsiteRedirect` | Path redirects (apply later in edge) |
| `WebsiteForm` | Public form definitions (Contact/Newsletter/Inquiry) |
| `WebsiteRevision` | Snapshot history for pages/posts |

Enums: `WebsitePublishStatus`, `WebsitePostKind`, `WebsiteMenuLocation`, `WebsiteMediaKind`, `WebsiteFormKind`.  
`AuditModule` extended with `WEBSITE`.

---

## 3. Services

Root: `lib/services/website/`

| Area | Files |
|------|-------|
| Permissions | `permissions.ts` — SUPER_ADMIN only (`canAccessWebsiteCms`) |
| Errors | `errors.ts` |
| Bootstrap / dashboard | `bootstrap.ts` — seed pages/menus/settings/forms + import static blog/news |
| Posts | `posts/mutations.ts` — create/update/delete/list + revisions + tags/related |
| Pages | `pages/mutations.ts` — upsert page/section |
| Media | `media/mutations.ts` — register/list/delete (storage cleanup) |
| Settings/menus/SEO/forms/redirects | `settings/mutations.ts` |
| Public loaders | `public/content.ts` — CMS-first blog/news + `getPublishedPageSections` |
| Validations | `lib/validations/website.ts` |
| Actions | `lib/actions/website.ts` |

Gap audit: `appendGapAuditEvent(..., { module: "WEBSITE", ... })`.

---

## 4. Dashboard Modules

Route hub: `/admin/website` (sidebar `W-00`, SUPER_ADMIN).

| Module | Route | Sprint 6 state |
|--------|-------|----------------|
| Dashboard | `/admin/website` | Stats + bootstrap button |
| Pages | `/admin/website/pages` | List + section counts (editor foundation) |
| Blog | `/admin/website/blog` | Full create/edit/delete/publish workflow UI |
| News | `/admin/website/news` | Full create/edit/delete/publish workflow UI |
| Media | `/admin/website/media` | Library list (upload UI later) |
| Menus | `/admin/website/menus` | Menu shells + item listing |
| SEO | `/admin/website/seo` | Service-ready placeholder UI |
| Settings | `/admin/website/settings` | Key/value listing |
| Forms | `/admin/website/forms` | Form definitions listing |
| Redirects | `/admin/website/redirects` | Redirect table listing |

Components: `components/website-admin/*`.

---

## 5. Rendering Architecture

- Blog/News marketing views now call `listPublic*` / `getPublic*` loaders.
- If **no published CMS posts** of that kind exist → static modules remain authoritative.
- After bootstrap/publish → DB becomes the source; UI components unchanged.
- `getPublishedPageSections(slug)` prepares Home/About/… section rendering without forcing UI rewrites yet.
- Static `lib/website/*.ts` files remain as fallback + bootstrap source.

---

## 6. CMS Flow

1. SUPER_ADMIN opens `/admin/website`.
2. Runs **راه‌اندازی از محتوای استاتیک** → creates system pages, menus, default settings, contact form stub, imports static blog/news as `PUBLISHED` (skips existing).
3. Edits Blog/News via admin forms (draft / scheduled / published / archived, featured, tags, cover label, revisions).
4. Public site reads published posts via Website services.
5. Future editors extend Pages sections, Media uploads, Menu items, SEO rows, Settings values without code deploys.

Cooperate remains `/cooperate` (Recruitment). Website Forms do not replace it.

---

## 7. Permissions

- **Only `SUPER_ADMIN`** may access Website CMS services/pages.
- Page-level `canAccessWebsiteCms` + service `assertWebsiteCmsAccess`.
- Middleware remains auth-gate only (ADR-004/014 unchanged).
- Future `CONTENT_EDITOR` reserved in permissions comments — not implemented.

---

## 8. Future Extensions

| Extension | Notes |
|-----------|--------|
| Visual section editor for Pages | Reuse `WebsiteSection.data` |
| Media binary upload UI | `registerWebsiteMedia` + storage.save under `website/` |
| Menu item CRUD UI | `upsertWebsiteMenuItem` already exists |
| SEO entity editor UI | `upsertWebsiteSeo` |
| Settings editor forms | `upsertWebsiteSetting` |
| Redirect enforcement | Read `WebsiteRedirect` in middleware/proxy |
| Form submissions | Persist inquiries via new service + ADR if needed |
| CONTENT_EDITOR role / capability | Extend permissions without schema rewrite |
| Rollback UI | Use `WebsiteRevision` snapshots |
| Mega menu | Nested `WebsiteMenuItem.parentId` |

---

## 9. Verification

| Check | Status |
|-------|--------|
| Lint | Pass |
| TypeScript (`tsc --noEmit`) | Pass |
| Build | Pass — `/admin/website/**` + marketing blog/news loaders |
| Migration | Applied locally + recorded (`website_cms_foundation`) |

---

## 10. Migration Notes

- Migration name: `20260718195457_website_cms_foundation`
- Created via `prisma migrate diff` against live DB (shadow DB drift prevented `migrate dev` generation).
- SQL applied with `prisma db execute`, then `migrate resolve --applied`.
- Production: run `prisma migrate deploy` (includes this additive migration).
- No data loss; all new tables/enums.
- After deploy, SUPER_ADMIN should run bootstrap once from `/admin/website`.

---

## Explicit non-goals (honored)

- No Sprint 7 work  
- No new marketing brochure pages  
- No Elementor/page-canvas builder  
- No ERP module rewrites  
- No Recruitment/auth/finance/payroll/ops/notifications/search/audit redesign beyond WEBSITE gap module wiring  

---

*End of Sprint 6 report. Stopped after Website CMS foundation.*
