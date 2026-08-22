# Claude handoff — Kadoos SEO blog batch

You are working in the **kadoos-portal** repo (not Cursor-specific).  
Do this task now. Do not wait for extra confirmation unless a human decision is required.

**One-line user prompt (paste this to Claude):**

> Repo kadoos-portal. Read `docs/prompts/blog-seo-batch-claude.md` and run that task. Default 20 SEO articles, status SCHEDULED one-per-day.

## Helper CLI (run these; do not reinvent)

```bash
npx tsx scripts/blog-seo-batch.ts help
npx tsx scripts/blog-seo-batch.ts slugs
npx tsx scripts/blog-seo-batch.ts plan --count 20 --status SCHEDULED
npx tsx scripts/blog-seo-batch.ts validate -- content/blog/<slug>.md …
npx tsx scripts/blog-seo-batch.ts publish -- content/blog/<slug>.md …
```

`plan` prints the next UTC slots + Jalali labels. Use those dates in frontmatter.

## Defaults

| Knob | Value |
|------|--------|
| Count | 20 unless the user names another number |
| Language | Persian, کارفرما / مدیر کارخانه, SEO keyword near the start of the title |
| Status | **`SCHEDULED`** + `scheduledAt` 08:00 UTC, one post per day, starting the day after the latest date `plan` reports |
| Manual queue | If they say پیش‌نویس / صفحه انتشار / خودم منتشر می‌کنم → **`DRAFT`** |
| Live now | Only if they explicitly say `PUBLISHED` |

Never write daily articles into `lib/website/blog-content.ts`.

## Hard rules

1. New file: `content/blog/<english-kebab-slug>.md` from `content/blog/_TEMPLATE.md`. Ignore `_*.md` when publishing.
2. Do not reuse a slug that `slugs` already lists.
3. Unique cover `public/blog/covers/<slug>.jpg`. Unique figures `public/blog/figures/<unique>.jpg`. Never reuse `/home/*` or another post’s image.
4. Photorealistic documentary construction/industrial photos. If you have an image tool, generate 1 cover + 2 figures per post (no readable logos/text). If you cannot generate images, still write the markdown with those paths and say images are missing — do not fake with homepage photos.
5. **Never** run bare `npm run blog:publish` (upserts every markdown file and can reset live CMS rows). Always `blog-seo-batch.ts publish --` + **only new files**.
6. Do not git commit or deploy unless asked.

## Write each post like existing pillars

Match length/tone of `content/blog/construction-quantity-takeoff-guide.md`:

- Intro + audience + 1–2 internal `/blog/*` links
- `##` / `###`, bullets, two `![alt](/blog/figures/… "caption")`
- FAQ (3–4 `###` questions)
- جمع‌بندی + `/services` + `/contact`
- `## منابع و مراجع` with **real** URLs only (FIDIC, PMI, ISO, ACI, ASTM, NFPA, OSHA, RICS, CII, ASHRAE, AWS, IEC). No invented DOIs.

Frontmatter required fields are in `_TEMPLATE.md`. `author: تیم فنی کادوس`. `publishDateLabel` = Jalali from `plan`.

Topics: high-search Persian industrial/construction keywords that do **not** duplicate existing slugs (سوله، پیمانکار، کارفرما، کف، حریق، قرارداد، متره، تهویه، برق، گود، بتن، BIM، مناقصه).

## After writing

1. `npx tsx scripts/blog-seo-batch.ts validate -- <new files>`
2. If Postgres is reachable: `npx tsx scripts/blog-seo-batch.ts publish -- <new files>` then run **publish again** so `relatedSlugs` between new posts resolve. If DB is down, leave files on disk and say so.
3. Add a day-N table to `docs/features/website/blog-editorial-seo.md` and one line in `docs/canon/progress.md`.

## Report

Slugs, status (`SCHEDULED` vs `DRAFT`), validate result, whether CMS upsert ran.

- `SCHEDULED` → host cron `POST /api/cron/website/schedule` publishes when due.
- `DRAFT` → `/admin/website/blog` filter پیش‌نویس → «انتشار».
