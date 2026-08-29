# Blog editorial — CMS + Markdown model

> Updated: 2026-08-29  
> **CMS list:** `/admin/website/blog` shows tag titles (برچسب) for DRAFT/SCHEDULED/PUBLISHED so unpublished rows are not label-blank.  
> **Live source of truth:** published `WebsitePost` in CMS (not TypeScript).  
> **Do not** put daily articles in `lib/website/blog-content.ts`.  
> **Redeploy safety:** `publish-blog-editorial.ts` updates content on existing rows but **does not overwrite** CMS `status` / `publishedAt` / `scheduledAt` unless `--force-status` or `BLOG_FORCE_STATUS=1`. Admin-published posts stay published even when Markdown still says `DRAFT`.  
> **Repeatable 20-post SEO batch:** playbook for Claude (no Cursor) is `docs/prompts/blog-seo-batch-claude.md` + `npx tsx scripts/blog-seo-batch.ts`. Cursor skill: `.cursor/skills/blog-seo-batch/SKILL.md`. Default `SCHEDULED` one-per-day; `DRAFT` if the user wants manual «انتشار».  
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
# validate images + frontmatter (all posts, or listed files only)
npm run blog:validate
npx tsx scripts/validate-blog-editorial.ts content/blog/<slug>.md

# upsert to CMS — pass only the new files (never bare npm run blog:publish for a batch)
npx tsx scripts/publish-blog-editorial.ts content/blog/<slug>.md
```

Frontmatter `status: SCHEDULED` + `scheduledAt` (defaults to `publishDateIso`) applies on **create** (new slug) — not public until due. Host cron `POST /api/cron/website/schedule` (`CRON_SECRET`, every 5 minutes in `deploy/remote-bootstrap.sh`) runs idempotent `processWebsiteSchedule` and flips due posts to `PUBLISHED`. Do not use `status: PUBLISHED` if you want a one-per-day drip.

Frontmatter `status: DRAFT` applies on **create** — visible in `/admin/website/blog` with a manual «انتشار» action, not public and not flipped by the schedule cron. Use DRAFT when the editor will publish on demand.

**Update behavior:** if the slug already exists in CMS, Markdown republish refreshes title/body/SEO/tags/cover but **keeps** the current CMS status (so admin «انتشار» survives VPS redeploy). To intentionally push frontmatter status onto an existing row, run with `--force-status` (or `BLOG_FORCE_STATUS=1`).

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

## 2026-08-17 (day 11) — five-post scheduled drip

One post per day, `SCHEDULED` in CMS (`scheduledAt` 08:00 UTC). Cron publishes when due.

| File | Slug | SEO intent | Go-live (UTC) |
|------|------|------------|---------------|
| `construction-quantity-takeoff-guide.md` | `/blog/construction-quantity-takeoff-guide` | متره و برآورد چیست | 2026-08-18 |
| `contractor-progress-invoice-guide.md` | `/blog/contractor-progress-invoice-guide` | صورت وضعیت پیمانکار | 2026-08-19 |
| `industrial-floor-design-guide.md` | `/blog/industrial-floor-design-guide` | کف صنعتی سوله | 2026-08-20 |
| `construction-site-safety-checklist.md` | `/blog/construction-site-safety-checklist` | ایمنی کارگاه ساختمانی | 2026-08-21 |
| `industrial-construction-permits-guide.md` | `/blog/industrial-construction-permits-guide` | مجوز ساخت سوله صنعتی | 2026-08-22 |

Unique covers/figures under `public/blog/covers/` and `public/blog/figures/`. Refs: RICS NRM, FIDIC Red Book, PMI PMBOK, ACI 302.1R, ISO 45001, OSHA, ISO 19650, CII.

## 2026-08-19 (day 12) — 20 draft posts for manual publish

SEO + practical employer-facing posts. CMS status is **`DRAFT`** (not `SCHEDULED`/`PUBLISHED`) so they appear in `/admin/website/blog` with «انتشار» and stay off the public site until you publish each one.

| File | Slug | SEO intent |
|------|------|------------|
| `industrial-shed-foundation-guide.md` | `/blog/industrial-shed-foundation-guide` | فونداسیون سوله صنعتی |
| `sandwich-panel-industrial-shed.md` | `/blog/sandwich-panel-industrial-shed` | ساندویچ پانل سوله |
| `overhead-crane-shed-design.md` | `/blog/overhead-crane-shed-design` | جرثقیل سقفی سوله |
| `geotechnical-soil-test-guide.md` | `/blog/geotechnical-soil-test-guide` | آزمایش خاک قبل از ساخت |
| `construction-management-mc-guide.md` | `/blog/construction-management-mc-guide` | مدیریت پیمان چیست |
| `construction-contract-types-guide.md` | `/blog/construction-contract-types-guide` | انواع قرارداد پیمانکاری |
| `construction-claim-guide.md` | `/blog/construction-claim-guide` | کلیم پیمانکاری |
| `epoxy-industrial-floor-guide.md` | `/blog/epoxy-industrial-floor-guide` | کفپوش اپوکسی صنعتی |
| `industrial-shed-ventilation-guide.md` | `/blog/industrial-shed-ventilation-guide` | تهویه سوله صنعتی |
| `industrial-shed-fire-protection.md` | `/blog/industrial-shed-fire-protection` | اطفای حریق سوله صنعتی |
| `steel-vs-concrete-industrial-building.md` | `/blog/steel-vs-concrete-industrial-building` | سوله فلزی یا بتنی |
| `industrial-shed-electrical-design.md` | `/blog/industrial-shed-electrical-design` | برق صنعتی سوله |
| `excavation-shoring-guide.md` | `/blog/excavation-shoring-guide` | گودبرداری و پایدارسازی |
| `concrete-testing-site-guide.md` | `/blog/concrete-testing-site-guide` | آزمایش بتن کارگاهی |
| `bim-construction-projects-guide.md` | `/blog/bim-construction-projects-guide` | BIM پروژه ساختمانی |
| `construction-tender-documents-guide.md` | `/blog/construction-tender-documents-guide` | اسناد مناقصه ساختمانی |
| `construction-site-mobilization-guide.md` | `/blog/construction-site-mobilization-guide` | تجهیز کارگاه ساختمانی |
| `factory-layout-design-guide.md` | `/blog/factory-layout-design-guide` | جانمایی سالن تولید |
| `contractor-delay-penalty-guide.md` | `/blog/contractor-delay-penalty-guide` | جریمه تأخیر پیمانکار |
| `construction-quality-control-plan.md` | `/blog/construction-quality-control-plan` | طرح کنترل کیفیت |

Unique covers under `public/blog/covers/<slug>.jpg` and two figures each under `public/blog/figures/`. Refs include ACI 318, ASTM, ISO 12480/45001/19650/9001, NFPA 13/72, ASHRAE 62.1, AISC, IEC 60364, AWS D1.1, RICS NRM, FIDIC, PMI, SCL Delay Protocol, EN 14509.

## 2026-08-22 (day 13) — 20 scheduled posts

One post per day, `SCHEDULED` (`scheduledAt` 08:00 UTC) starting 2026-09-12.

| File | Slug | SEO intent | Go-live (UTC) |
|------|------|------------|---------------|
| `shop-drawing-steel-structure-guide.md` | `/blog/shop-drawing-steel-structure-guide` | شاپ دراوینگ اسکلت فلزی | 2026-09-12 |
| `portal-frame-vs-truss-shed.md` | `/blog/portal-frame-vs-truss-shed` | سوله قاب صلب یا خرپایی | 2026-09-13 |
| `steel-painting-fireproofing-guide.md` | `/blog/steel-painting-fireproofing-guide` | رنگ و ضدحریق اسکلت | 2026-09-14 |
| `industrial-mezzanine-design-guide.md` | `/blog/industrial-mezzanine-design-guide` | نیم‌طبقه سوله | 2026-09-15 |
| `shed-skylight-natural-light-guide.md` | `/blog/shed-skylight-natural-light-guide` | نورگیر سوله | 2026-09-16 |
| `industrial-door-dock-leveler-guide.md` | `/blog/industrial-door-dock-leveler-guide` | درب صنعتی و داک لولر | 2026-09-17 |
| `warehouse-rack-floor-load-guide.md` | `/blog/warehouse-rack-floor-load-guide` | بار قفسه انبار | 2026-09-18 |
| `industrial-yard-drainage-paving.md` | `/blog/industrial-yard-drainage-paving` | محوطه‌سازی کارخانه | 2026-09-19 |
| `lightning-protection-industrial-shed.md` | `/blog/lightning-protection-industrial-shed` | صاعقه‌گیر سوله | 2026-09-20 |
| `construction-rfi-process-guide.md` | `/blog/construction-rfi-process-guide` | RFI پروژه | 2026-09-21 |
| `construction-daily-site-report.md` | `/blog/construction-daily-site-report` | گزارش روزانه کارگاه | 2026-09-22 |
| `retention-performance-bond-guide.md` | `/blog/retention-performance-bond-guide` | حسن انجام کار | 2026-09-23 |
| `construction-all-risk-insurance.md` | `/blog/construction-all-risk-insurance` | بیمه تمام‌خطر | 2026-09-24 |
| `value-engineering-construction-guide.md` | `/blog/value-engineering-construction-guide` | مهندسی ارزش | 2026-09-25 |
| `list-baha-vs-lump-sum.md` | `/blog/list-baha-vs-lump-sum` | فهرست بها یا مقطوع | 2026-09-26 |
| `steel-bolt-vs-weld-connections.md` | `/blog/steel-bolt-vs-weld-connections` | پیچ یا جوش | 2026-09-27 |
| `concrete-curing-site-guide.md` | `/blog/concrete-curing-site-guide` | عمل‌آوری بتن | 2026-09-28 |
| `expansion-joint-industrial-slab.md` | `/blog/expansion-joint-industrial-slab` | درز کف صنعتی | 2026-09-29 |
| `construction-kickoff-checklist.md` | `/blog/construction-kickoff-checklist` | جلسه شروع پروژه | 2026-09-30 |
| `subcontractor-management-guide.md` | `/blog/subcontractor-management-guide` | پیمانکار جزء | 2026-10-01 |
