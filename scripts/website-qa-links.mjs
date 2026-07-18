#!/usr/bin/env node
/**
 * Lightweight marketing link inventory check (Sprint 12 QA).
 * Validates known marketing paths exist as App Router pages.
 * Usage: node scripts/website-qa-links.mjs
 */

import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const marketing = path.join(root, "app", "(marketing)");

const PATHS = [
  "/",
  "/about",
  "/services",
  "/projects",
  "/careers",
  "/blog",
  "/news",
  "/faq",
  "/contact",
  "/consultation",
  "/certificates",
  "/gallery",
  "/downloads",
  "/site-search",
  "/privacy",
  "/terms",
];

function pageFileFor(routePath) {
  if (routePath === "/") {
    return path.join(marketing, "page.tsx");
  }
  return path.join(marketing, routePath.slice(1), "page.tsx");
}

let failed = 0;
for (const route of PATHS) {
  const file = pageFileFor(route);
  const ok = existsSync(file);
  console.log(`${ok ? "OK " : "MISS"}  ${route}  →  ${path.relative(root, file)}`);
  if (!ok) failed += 1;
}

const health = path.join(root, "app", "api", "health", "route.ts");
const robots = path.join(root, "app", "robots.ts");
const sitemap = path.join(root, "app", "sitemap.ts");
for (const [label, file] of [
  ["health", health],
  ["robots", robots],
  ["sitemap", sitemap],
]) {
  const ok = existsSync(file);
  console.log(`${ok ? "OK " : "MISS"}  ${label}  →  ${path.relative(root, file)}`);
  if (!ok) failed += 1;
}

if (failed > 0) {
  console.error(`\nFailed: ${failed} missing route file(s).`);
  process.exit(1);
}

console.log("\nAll marketing link targets present.");
