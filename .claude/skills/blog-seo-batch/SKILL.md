---
name: blog-seo-batch
description: >-
  Creates a batch of Persian SEO long-form industrial/construction blog
  posts (default 20), unique photorealistic covers/figures, and upserts
  them into Website CMS. Default status is SCHEDULED (one-per-day drip).
  Use when the user asks for maghale, 20 maghale, SEO blog batch, schedule
  posts, pishnevis, or the Kadoos editorial drip. Works in Claude Code
  without Cursor.
---

# Blog SEO batch (Claude)

Follow the standalone playbook (no Cursor tools required):

**[docs/prompts/blog-seo-batch-claude.md](../../../docs/prompts/blog-seo-batch-claude.md)**

Run the helper CLI:

```bash
npx tsx scripts/blog-seo-batch.ts slugs
npx tsx scripts/blog-seo-batch.ts plan --count 20 --status SCHEDULED
npx tsx scripts/blog-seo-batch.ts validate -- content/blog/<slug>.md
npx tsx scripts/blog-seo-batch.ts publish -- content/blog/<slug>.md
```

Existing slugs: list via `slugs`, or see `.cursor/skills/blog-seo-batch/reference.md`.
Default **20** posts, default **`SCHEDULED`**. Never bare `npm run blog:publish`.
