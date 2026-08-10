/**
 * One-off generator: default Open Graph / Twitter share card (1200×630).
 * Composes ADR-015 blueprint canvas + centered brand mark + site name.
 * Re-run after replacing public/brand/kadoos-logo.png.
 *
 *   npx tsx scripts/generate-default-og.ts
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

const ROOT = path.join(process.cwd(), "public");
const SOURCE = path.join(ROOT, "brand", "kadoos-logo.png");
const OUT_DIR = path.join(ROOT, "og");
const OUT_FILE = path.join(OUT_DIR, "default-og.png");

const WIDTH = 1200;
const HEIGHT = 630;
const BLUEPRINT = "#0f2c40";
const PAPER = "#eae7dd";
const LINE = "#5fafc4";
const MARK_SIZE = 340;

function gridOverlay(): Buffer {
  // Subtle blueprint grid (matches marketing --line on --blueprint).
  return Buffer.from(`<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="${LINE}" stroke-opacity="0.18" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#grid)"/>
  <rect x="48" y="48" width="${WIDTH - 96}" height="${HEIGHT - 96}" fill="none" stroke="${LINE}" stroke-opacity="0.35" stroke-width="1"/>
</svg>`);
}

function textOverlay(): Buffer {
  // System fonts: Tahoma/Segoe UI cover Persian on Windows generators; Latin fallback always.
  return Buffer.from(`<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <text x="600" y="500" text-anchor="middle" fill="${PAPER}" font-size="40" font-family="Tahoma, 'Segoe UI', Arial, sans-serif" direction="rtl">گروه مهندسین کادوس</text>
  <text x="600" y="548" text-anchor="middle" fill="${LINE}" font-size="18" font-family="Consolas, 'Courier New', monospace" letter-spacing="3">KADOOS ENGINEERING GROUP</text>
</svg>`);
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const mark = await sharp(SOURCE)
    .resize(MARK_SIZE, MARK_SIZE, { fit: "inside" })
    .png()
    .toBuffer();

  const markTop = Math.round((HEIGHT - MARK_SIZE) / 2) - 36;
  const markLeft = Math.round((WIDTH - MARK_SIZE) / 2);

  const png = await sharp({
    create: {
      width: WIDTH,
      height: HEIGHT,
      channels: 3,
      background: BLUEPRINT,
    },
  })
    .composite([
      { input: gridOverlay(), top: 0, left: 0 },
      { input: mark, top: markTop, left: markLeft },
      { input: textOverlay(), top: 0, left: 0 },
    ])
    .png()
    .toBuffer();

  await writeFile(OUT_FILE, png);
  const meta = await sharp(png).metadata();
  console.log(
    `Wrote ${path.relative(process.cwd(), OUT_FILE)} (${meta.width}×${meta.height})`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
