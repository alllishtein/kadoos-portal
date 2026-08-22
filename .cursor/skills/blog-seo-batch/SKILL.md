---
name: blog-seo-batch
description: >-
  Creates a batch of Persian SEO long-form industrial/construction blog
  posts (default 20), unique photorealistic covers/figures, and upserts
  them into Website CMS. Default status is SCHEDULED (one-per-day drip).
  Use when the user asks for maghale, 20 maghale, SEO blog batch, schedule
  posts, pishnevis, safe enteshar, blog editorial drip, or the same model
  as prior Kadoos SEO article drops — including Claude/Cursor handoff.
---

# Blog SEO batch (Kadoos)

Read this skill **before** writing posts. Full editorial contract:
[docs/features/website/blog-editorial-seo.md](../../../docs/features/website/blog-editorial-seo.md).
Existing slugs / structure: [reference.md](reference.md).

**Claude / outside Cursor:** follow [docs/prompts/blog-seo-batch-claude.md](../../../docs/prompts/blog-seo-batch-claude.md) and `npx tsx scripts/blog-seo-batch.ts` (no Cursor GenerateImage required).

## Defaults (do not ask unless the user contradicts)

| Knob | Default |
|------|---------|
| Count | **20** (or the number they name) |
| Audience | کارفرما / مدیر کارخانه — practical Persian, SEO keyword near title start |
| CMS status | **`SCHEDULED`** + `scheduledAt` 08:00 UTC, **one post per day** starting the day after the latest existing `scheduledAt`/`publishDateIso` in `content/blog/*.md` |
| Manual publish instead | If they say پیش‌نویس / صفحه انتشار / خودم منتشر می‌کنم → **`DRAFT`** (no cron publish) |
| Live now | Only if they explicitly say `PUBLISHED` |

Never put daily articles in `lib/website/blog-content.ts`.

## Hard rules

1. Copy [content/blog/_TEMPLATE.md](../../../content/blog/_TEMPLATE.md) → `content/blog/<slug>.md`. Files starting with `_` are ignored.
2. English kebab `slug`. Do **not** reuse slugs already in `content/blog/` (see reference).
3. Unique cover: `public/blog/covers/<slug>.jpg`. Unique body figures: `public/blog/figures/<unique-name>.jpg`. **Never** reuse `/home/*` or another post’s image.
4. Photorealistic documentary images (GenerateImage). One image at a time; wait ~40s after HTTP 429.
5. After generation, copy files into `public/blog/covers/` and `public/blog/figures/` (generator may drop them in the Cursor `assets/` folder).
6. **Never** run bare `npm run blog:publish` (that upserts *all* markdown and can reset live CMS status). Pass **only the new files**.
7. Do not deploy or commit unless asked.

## Workflow

1. List existing `content/blog/*.md` slugs + SEO intents. Pick **new** high-search Persian keywords (سوله / پیمانکار / کارفرما / کف / حریق / قرارداد / متره) that do not duplicate pillars.
2. Write 20 long-form FA posts (~same length as `construction-quantity-takeoff-guide.md`):
   - intro + audience + 1–2 internal `/blog/*` links
   - `##` / `###`, bullets, 2 figures (`![alt](/blog/figures/… "caption")`)
   - FAQ (3–4)
   - جمع‌بندی + `/services` + `/contact`
   - `## منابع و مراجع` with **real** URLs (FIDIC, PMI, ISO, ACI, ASTM, NFPA, OSHA, RICS, CII, ASHRAE, AWS, IEC). No invented DOIs.
3. Frontmatter must include all required fields from the template (`author: تیم فنی کادوس`). `publishDateLabel` is Jalali.
4. Generate 1 cover + 2 figures per post (unique scene, no readable logos/text).
5. Validate:

```bash
npx tsx scripts/validate-blog-editorial.ts content/blog/<slug>.md …
```

6. If local Postgres is up (`docker compose -f docker-compose.local-dev.yml up -d`):

```bash
npx tsx scripts/publish-blog-editorial.ts content/blog/<slug>.md …
```

Run the same file list **twice** so `relatedSlugs` among new posts resolve. If DB is down, leave files on disk and say so.

7. Update the day-N table in `docs/features/website/blog-editorial-seo.md` and one line in `docs/canon/progress.md`.

## After

Report: slugs, status (`SCHEDULED` vs `DRAFT`), validate result, whether CMS upsert ran.  
`SCHEDULED` → cron `POST /api/cron/website/schedule` publishes when due.  
`DRAFT` → `/admin/website/blog` filter پیش‌نویس → «انتشار».
