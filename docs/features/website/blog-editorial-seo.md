# Blog editorial — CMS + Markdown model

> Updated: 2026-08-10  
> **Live source of truth:** published `WebsitePost` in CMS (not TypeScript).  
> **Do not** put daily articles in `lib/website/blog-content.ts`.  
> **Nav:** وبلاگ is in `WEBSITE_PRIMARY_NAV` (not «بیشتر»). CMS HEADER uses `sortOrder < 10` = primary.  
> **Platform SEO (meta/OG/JSON-LD/robots):** see [seo-hardening-milestones.md](./seo-hardening-milestones.md) (M0–M5 COMPLETE) — separate from this editorial content program.

## Two supported authoring paths (pick one)

### A) Admin CMS (human editors) — conventional

1. Upload cover/body images in `/admin/website/media` if needed.
2. Create/edit at `/admin/website/blog` (title, summary, body, tags, related, SEO, cover).
3. Set status to **منتشرشده** / schedule.
4. Public site reads CMS immediately (`hasPublishedPosts` → CMS wins over static).

Body markup in the textarea (same as Markdown body rules):

- blank line between blocks
- `##` / `###` headings
- `![alt](url "caption")` figures
- `[label](url)` links
- `- item` bullets

### B) Git Markdown (AI / SEO batch) — recommended for agents

1. Copy `content/blog/_TEMPLATE.md` → `content/blog/<slug>.md` (files starting with `_` are ignored by publish).
2. Fill frontmatter + long-form body.
3. Publish to CMS:

```bash
npm run blog:publish
# or one file:
npx tsx scripts/publish-blog-editorial.ts content/blog/<slug>.md
```

4. Optional polish later in `/admin/website/blog`.

Parser: `lib/website/blog-markdown.ts`.

## What `lib/website/blog-content.ts` is for

- Bootstrap seed + **empty-CMS fallback** only (short legacy posts).
- Never the daily editorial pipeline.

## Cadence & quality bar

- Early: up to 2 long-form posts/day; then 1–2/week once pillars exist.
- Scientific tone, precise terms, FAQ section for SEO, `## منابع و مراجع` with **real** foreign citations (no invented DOIs).
- Internal links to `/services`, `/projects`, `/contact`, `/cooperate`, related `/blog/*`.
- Unique `metaTitle` / `metaDescription` for CMS/OG (sharing + search snippets); browser tab document title stays fixed `مهندسین کادوس` (`DOCUMENT_TAB_TITLE`).
- Unique imagery: each post needs its own cover under `public/blog/covers/<slug>.jpg` and body figures under `public/blog/figures/…`. Do **not** reuse `/home/*` homepage photos across articles.

## 2026-08-01 (day 1)

| File | Slug |
|------|------|
| `content/blog/what-is-epc-project-guide.md` | `/blog/what-is-epc-project-guide` |
| `content/blog/civil-mech-elec-preconstruction-checklist.md` | `/blog/civil-mech-elec-preconstruction-checklist` |

Refs: FIDIC Silver Book, CII, ISO 19650 guidance, MDPI Buildings 2024, JITS 2024, Autodesk clash guide, Springer IIS 2026.

## 2026-08-03 (day 3) — broader audience

| File | Slug | SEO intent |
|------|------|------------|
| `when-do-you-need-engineering-consultant.md` | `/blog/when-do-you-need-engineering-consultant` | مشاور مهندسی کیست |
| `contractor-vs-engineering-consultant.md` | `/blog/contractor-vs-engineering-consultant` | تفاوت پیمانکار و مشاور |
| `questions-before-industrial-construction.md` | `/blog/questions-before-industrial-construction` | سوالات قبل از ساخت صنعتی |
| `young-engineers-industrial-projects-path.md` | `/blog/young-engineers-industrial-projects-path` | مسیر مهندسان جوان |

Covers/figures: unique assets under `public/blog/covers/` and `public/blog/figures/` (not homepage `/home/*` reuse).

## 2026-08-05 (day 5) — SEO + broad audience

| File | Slug | SEO intent |
|------|------|------------|
| `how-to-choose-contractor.md` | `/blog/how-to-choose-contractor` | انتخاب پیمانکار خوب |
| `why-construction-projects-get-delayed.md` | `/blog/why-construction-projects-get-delayed` | تأخیر پروژه ساختمانی |

Refs: PMI PMBOK, Construction Industry Institute (CII).

## 2026-08-08 (day 8) — cost + supervision SEO

| File | Slug | SEO intent |
|------|------|------------|
| `industrial-shed-construction-cost.md` | `/blog/industrial-shed-construction-cost` | هزینه ساخت سوله صنعتی |
| `site-supervision-guide.md` | `/blog/site-supervision-guide` | نظارت کارگاهی چیست |

Unique covers/figures under `public/blog/covers/` and `public/blog/figures/`. Refs: Autodesk clash guidance, PMI PMBOK, FIDIC Red Book, CII.

## 2026-08-09 (day 9) — change control + handover SEO

| File | Slug | SEO intent |
|------|------|------------|
| `construction-change-order-guide.md` | `/blog/construction-change-order-guide` | دستور تغییر کار ساختمانی |
| `project-handover-checklist.md` | `/blog/project-handover-checklist` | چک‌لیست تحویل پروژه / ازبیلت |

Unique covers/figures under `public/blog/covers/` and `public/blog/figures/`. Refs: PMI PMBOK, FIDIC Red Book, Autodesk clash guidance.

## 2026-08-10 (day 10) — industrial design SEO pillar

| File | Slug | SEO intent |
|------|------|------------|
| `industrial-shed-design-guide.md` | `/blog/industrial-shed-design-guide` | طراحی سوله صنعتی |

Unique cover/figures under `public/blog/covers/` and `public/blog/figures/`. Complements cost article. Refs: FIDIC Red Book, Autodesk clash guidance, PMI PMBOK, CII.
