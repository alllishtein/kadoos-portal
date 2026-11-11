# Website CMS — blog images, certificates, custom pages (2026-11-11)

> **Status:** COMPLETE (Stages 1–4)

## Problems fixed

| # | Symptom | Root cause |
|---|---------|------------|
| 1 | Blog image upload fails | Server Action body limit defaulted to **1MB** (and proxy body to 10MB); no `bodySizeLimit` in `next.config.ts`. Blog form also had no upload / body-image insert. |
| 2 | Certificates: no upload | No admin surface; catalog only editable as raw JSON section on the `certificates` page. |
| 3 | New CMS page 404 / raw JSON | No public route for SYSTEM pages with custom slugs; `/lp/*` rendered section JSON; middleware sent anonymous `/{slug}` to `/login`. |

The 1MB limit also broke >1MB uploads in the project / site-visit media UI (commit `1a7358f`, Server Actions) — fixed by the same config.

## Backend (Stage 1)

- `next.config.ts`: `experimental.serverActions.bodySizeLimit = "110mb"`, `experimental.proxyClientMaxBodySize = "110mb"`.
- Custom pages: SYSTEM `WebsitePage` with a non-built-in slug renders at `/{slug}`.
  - `lib/website/routes.ts`: `RESERVED_PAGE_SLUGS`, `isReservedPageSlug`, `isCustomPagePath` (wired into `isWebsitePublicPath` — anonymous access).
  - `upsertWebsitePage` rejects creating a SYSTEM page with a reserved slug (`CONFLICT`, FA message).
  - `lib/services/website/custom-page-loader.ts`: `getCustomPageContent(slug)`, `isCustomPageSlug`, `listPublishedCustomPageSlugs`.
  - `app/sitemap.ts` includes published custom pages (honors `sitemapInclude`).
- Content blocks (`lib/services/website/content-blocks.ts`): section `data` shape `{ type: "content", heading, body, mediaId, imageAlt, imageCaption }`; `resolveContentBlocks` resolves public media URLs. Used by custom pages and landings.
- Certificates (`lib/services/website/certificates-admin.ts`): `getCertificatesAdmin`, `saveCertificatesCatalog` edit the `catalog` section of page `certificates` (created/resurrected via Prisma when missing — **not** `upsertWebsitePage`, which rejects reserved marketing slugs). Action: `saveCertificatesCatalogAction`. Explicitly emptied CMS catalog no longer falls back to static placeholders.

No schema change. No ADR (additive config + loaders only).

## Frontend (Stage 2)

- **Blog / news form:** cover upload + library pick; «افزودن تصویر به متن» inserts `![alt](/api/website/media/ID)` at cursor (`CmsMediaPicker`).
- **Certificates admin:** `/admin/website/certificates` + nav entry W-20; list/add/edit/delete + image upload via `saveCertificatesCatalogAction`.
- **Pages:** section editor defaults to content blocks (heading/body/image); JSON advanced toggle remains. Media options loaded on pages admin.
- **Public:** `app/(marketing)/[slug]/page.tsx` renders custom SYSTEM pages; `/lp/[slug]` uses `ContentBlocksView` instead of raw JSON; draft preview shows blocks.
- Reserved slugs include app segments **and** built-in marketing paths (`/about`, `/blog`, …).

## Operator usage

| Task | Where |
|------|--------|
| Cover / insert image in blog or news | `/admin/website/blog` or `/admin/website/news` — cover picker + «افزودن تصویر به متن» |
| Certificate images & catalog | `/admin/website/certificates` (W-20) |
| New public page at `/{slug}` | `/admin/website/pages` — SYSTEM, non-reserved slug, PUBLISHED; sections as content blocks |
| Landing at `/lp/{slug}` | Same pages admin, pageKind LANDING |
| Draft preview | `/admin/website/preview/page/[id]` |
| Media library | `/admin/website/media` (also reachable from pickers) |

Access: `website.admin` / SUPER_ADMIN / active CMS membership (site feature `website` on). External portal roles cannot manage CMS.

## Live verify (Stage 3)

- Script: `npx tsx scripts/live-verify-cms-media-pages-certificates.ts`
- Local: Postgres `docker-compose.local-dev.yml` (:5433); Next on **:3001** when :3000 is taken (Grafana). Use `BASE_URL=http://127.0.0.1:3001`.
- Observed `CMS_MEDIA_PAGES_CERTIFICATES_LIVE_VERIFY_OK` (2026-11-11): media upload + anonymous `/api/website/media/:id`; blog cover/body image URL on public post; reserved `about` → CONFLICT; anonymous `/{slug}` 200 with content blocks (no login redirect); certificates catalog save + public `/certificates` title; empty catalog stays empty (idempotent).
- **Fix during Stage 3:** `saveCertificatesCatalog` creates/resurrects the backing `certificates` row via Prisma (reserved marketing slug blocked `upsertWebsitePage`).

## Closeout (Stage 4)

- Docs: this file COMPLETE; `docs/canon/progress.md`; operator note in `functional-usage-guide.md`; `docs/README.md` index; standing conventions in `.cursorrules`.
- Verify: live-verify OK; final `tsc` / eslint / build; `scripts/rbac-verify-cms-media-pages.ts` → `CMS_RBAC_REGRESSION_OK` (SUPER_ADMIN + CEO allowed, EXTERNAL_USER FORBIDDEN).
- Unrelated local-dev finding (Turbopack type-file truncation during concurrent `tsc`): `docs/ops/local-dev-turbopack-types-corruption.md`.
