# Marketing brand wording + compact page heroes (2026-08-08)

## Brand

Public brand string is **گروه مهندسین کادوس** (not «گروه مهندسی»).

- Canonical: `COMPANY_NAME_FA` in `lib/brand/constants.ts`
- Runtime repair for stale CMS: `normalizeCompanyBrandFa()` in homepage hero + footer menus
- One-shot DB repair: `npx tsx scripts/repair-company-brand-fa.ts`
- Bootstrap upserts `companyName` / `footerCopyright` to the correct brand

## Page heroes

`WebsiteHero` `size`:

| Value | Use |
|-------|-----|
| `full` | Home / `brandFirst` campaign landings — tall fold (`--hero-min`) |
| `page` | Inner marketing pages — short banner so body content is above the fold |

Default: `full` when `brandFirst`, otherwise `page`.

## Header chrome

`علاقه‌مندی‌ها` removed from desktop header actions and mobile menu drawer. Route `/favorites` and in-page favorite buttons remain available; they are just not promoted in primary chrome.
