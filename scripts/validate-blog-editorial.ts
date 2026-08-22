/**
 * Validate editorial Markdown under content/blog (frontmatter, body, local images).
 *
 *   npx tsx scripts/validate-blog-editorial.ts
 *   npx tsx scripts/validate-blog-editorial.ts content/blog/my-slug.md
 */
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { parseBlogMarkdown } from "../lib/website/blog-markdown";

const CONTENT_DIR = path.join(process.cwd(), "content", "blog");
const PUBLIC_DIR = path.join(process.cwd(), "public");

function publicFromUrl(url: string): string {
  return path.join(PUBLIC_DIR, url.replace(/^\//, "").split("?")[0] ?? "");
}

async function resolveFiles(argv: string[]): Promise<string[]> {
  const args = argv.slice(2).filter((arg) => !arg.startsWith("-"));
  if (args.length > 0) {
    return args.map((arg) =>
      path.isAbsolute(arg) ? arg : path.join(process.cwd(), arg),
    );
  }
  if (!existsSync(CONTENT_DIR)) {
    throw new Error(`Missing ${CONTENT_DIR}`);
  }
  const names = await readdir(CONTENT_DIR);
  return names
    .filter((name) => name.endsWith(".md") && !name.startsWith("_"))
    .map((name) => path.join(CONTENT_DIR, name))
    .sort();
}

async function main() {
  const files = await resolveFiles(process.argv);
  if (files.length === 0) {
    throw new Error("No Markdown files to validate");
  }

  let failed = 0;
  for (const file of files) {
    const rel = path.relative(process.cwd(), file);
    try {
      const raw = await readFile(file, "utf8");
      const doc = parseBlogMarkdown(raw, rel);
      if (doc.body.length === 0) {
        throw new Error("empty body");
      }
      if (doc.coverImageUrl) {
        const cover = publicFromUrl(doc.coverImageUrl);
        if (!existsSync(cover)) {
          throw new Error(`missing cover ${doc.coverImageUrl}`);
        }
      }
      const figs = doc.body.filter((block) => block.startsWith("!["));
      for (const fig of figs) {
        const match = /\((\/blog\/[^)\s]+)/.exec(fig);
        if (!match) {
          throw new Error(`figure missing /blog/ url: ${fig.slice(0, 80)}`);
        }
        const abs = publicFromUrl(match[1]);
        if (!existsSync(abs)) {
          throw new Error(`missing figure ${match[1]}`);
        }
      }
      console.log(
        `OK ${doc.slug} status=${doc.status ?? "PUBLISHED"} blocks=${doc.body.length} figs=${figs.length}`,
      );
    } catch (error) {
      failed += 1;
      const message = error instanceof Error ? error.message : String(error);
      console.error(`FAIL ${rel}: ${message}`);
    }
  }

  if (failed > 0) {
    console.error(`VALIDATE_FAIL ${failed}/${files.length}`);
    process.exitCode = 1;
    return;
  }
  console.log(`VALIDATE_OK ${files.length}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
