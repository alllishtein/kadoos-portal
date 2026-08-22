@AGENTS.md

## SEO blog batch (outside Cursor)

If the user asks for a batch of maghale / SEO articles / schedule posts:

1. Read and execute `docs/prompts/blog-seo-batch-claude.md`
2. Use `npx tsx scripts/blog-seo-batch.ts` (`slugs`, `plan`, `validate`, `publish`)
3. Default: **20** posts, **`SCHEDULED`** one-per-day
