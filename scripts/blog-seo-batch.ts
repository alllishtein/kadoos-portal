/**
 * CLI for the SEO blog batch task — usable by Claude Code / any agent,
 * not only Cursor.
 *
 *   npx tsx scripts/blog-seo-batch.ts help
 *   npx tsx scripts/blog-seo-batch.ts slugs
 *   npx tsx scripts/blog-seo-batch.ts plan --count 20 --status SCHEDULED
 *   npx tsx scripts/blog-seo-batch.ts validate -- content/blog/a.md
 *   npx tsx scripts/blog-seo-batch.ts publish -- content/blog/a.md
 */
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import path from "node:path";

import { parseBlogMarkdown } from "../lib/website/blog-markdown";

const CONTENT_DIR = path.join(process.cwd(), "content", "blog");

function printHelp() {
  console.log(`blog-seo-batch — Kadoos SEO article drip

Commands:
  help                         this text
  slugs                        list existing content/blog slugs
  plan [--count 20] [--status SCHEDULED|DRAFT]
                               next UTC slots + Jalali labels
  validate -- <files>          wrap scripts/validate-blog-editorial.ts
  publish  -- <files>          wrap scripts/publish-blog-editorial.ts
                               (files required — refuses all-posts publish)

Playbook: docs/prompts/blog-seo-batch-claude.md
`);
}

function parseFlag(args: string[], name: string): string | undefined {
  const index = args.indexOf(name);
  if (index < 0) return undefined;
  return args[index + 1];
}

function filesAfterDash(args: string[]): string[] {
  const dash = args.indexOf("--");
  const raw = dash >= 0 ? args.slice(dash + 1) : args.filter((a) => !a.startsWith("-"));
  return raw.filter((a) => a !== "validate" && a !== "publish" && a !== "plan" && a !== "slugs" && a !== "help");
}

function gregorianToJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const gDaysInMonth = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    355666 +
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) +
    gd +
    gDaysInMonth[gm - 1];
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return [jy, jm, jd];
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function jalaliLabel(iso: Date): string {
  const [jy, jm, jd] = gregorianToJalali(
    iso.getUTCFullYear(),
    iso.getUTCMonth() + 1,
    iso.getUTCDate(),
  );
  return `${jy}/${pad2(jm)}/${pad2(jd)}`;
}

async function listMarkdownFiles(): Promise<string[]> {
  if (!existsSync(CONTENT_DIR)) {
    throw new Error(`Missing ${CONTENT_DIR}`);
  }
  const names = await readdir(CONTENT_DIR);
  return names
    .filter((name) => name.endsWith(".md") && !name.startsWith("_"))
    .map((name) => path.join(CONTENT_DIR, name))
    .sort();
}

async function cmdSlugs() {
  const files = await listMarkdownFiles();
  for (const file of files) {
    const raw = await readFile(file, "utf8");
    const doc = parseBlogMarkdown(raw, path.relative(process.cwd(), file));
    console.log(`${doc.slug}\t${doc.status ?? "PUBLISHED"}\t${doc.publishDateIso}`);
  }
  console.log(`SLUG_COUNT ${files.length}`);
}

async function latestSlotUtc(): Promise<Date> {
  const files = await listMarkdownFiles();
  let latest = 0;
  for (const file of files) {
    const raw = await readFile(file, "utf8");
    const doc = parseBlogMarkdown(raw, path.relative(process.cwd(), file));
    const iso = doc.scheduledAt ?? doc.publishDateIso;
    const t = Date.parse(iso);
    if (!Number.isNaN(t)) latest = Math.max(latest, t);
  }
  return new Date(latest || Date.now());
}

function nextUtcDays(after: Date, count: number): Date[] {
  const start = new Date(
    Date.UTC(after.getUTCFullYear(), after.getUTCMonth(), after.getUTCDate() + 1, 8, 0, 0, 0),
  );
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    return d;
  });
}

async function cmdPlan(args: string[]) {
  const count = Math.max(1, Number(parseFlag(args, "--count") ?? "20") || 20);
  const status = (parseFlag(args, "--status") ?? "SCHEDULED").toUpperCase();
  if (status !== "SCHEDULED" && status !== "DRAFT" && status !== "PUBLISHED") {
    throw new Error(`Invalid --status ${status}`);
  }
  const after = await latestSlotUtc();
  const slots = nextUtcDays(after, count);
  console.log(`STATUS ${status}`);
  console.log(`AFTER ${after.toISOString()}`);
  slots.forEach((slot, i) => {
    console.log(
      `${i + 1}\t${slot.toISOString()}\t${jalaliLabel(slot)}`,
    );
  });
}

function runTsx(script: string, files: string[]): Promise<number> {
  if (files.length === 0) {
    return Promise.reject(
      new Error("Pass files after --  (refusing all-posts upsert)"),
    );
  }
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.platform === "win32" ? "npx.cmd" : "npx",
      ["tsx", script, ...files],
      { stdio: "inherit", cwd: process.cwd(), shell: process.platform === "win32" },
    );
    child.on("error", reject);
    child.on("close", (code) => resolve(code ?? 1));
  });
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] ?? "help";

  if (command === "help" || command === "-h" || command === "--help") {
    printHelp();
    return;
  }
  if (command === "slugs") {
    await cmdSlugs();
    return;
  }
  if (command === "plan") {
    await cmdPlan(args.slice(1));
    return;
  }
  if (command === "validate") {
    const files = filesAfterDash(args.slice(1));
    const code = await runTsx("scripts/validate-blog-editorial.ts", files);
    process.exitCode = code;
    return;
  }
  if (command === "publish") {
    const files = filesAfterDash(args.slice(1));
    const code = await runTsx("scripts/publish-blog-editorial.ts", files);
    process.exitCode = code;
    return;
  }
  throw new Error(`Unknown command: ${command}. Run: npx tsx scripts/blog-seo-batch.ts help`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
