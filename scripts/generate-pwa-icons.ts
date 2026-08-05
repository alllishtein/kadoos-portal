/**
 * One-off generator: PWA icon set from public/brand/kadoos-logo.png (1024×1024).
 * Re-run after replacing the source logo; outputs go to public/icons/ and public/favicon.ico.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

const ROOT = path.join(process.cwd(), "public");
const SOURCE = path.join(ROOT, "brand", "kadoos-logo.png");
const ICONS_DIR = path.join(ROOT, "icons");
const BLUEPRINT = "#0f2c40";

async function resizeAny(size: number) {
  return sharp(SOURCE).resize(size, size, { fit: "cover" }).png().toBuffer();
}

/** Maskable safe zone: keep mark inside ~72% center (Android adaptive icon guideline). */
async function resizeMaskable(size: number) {
  const inner = Math.round(size * 0.72);
  const mark = await sharp(SOURCE).resize(inner, inner, { fit: "inside" }).png().toBuffer();
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: BLUEPRINT,
    },
  })
    .composite([{ input: mark, gravity: "center" }])
    .png()
    .toBuffer();
}

function encodeIco(pngBuffers: { width: number; height: number; data: Buffer }[]) {
  const count = pngBuffers.length;
  const headerSize = 6;
  const entrySize = 16;
  let offset = headerSize + count * entrySize;
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  const entries: Buffer[] = [];
  const bodies: Buffer[] = [];

  for (const { width, height, data } of pngBuffers) {
    const entry = Buffer.alloc(entrySize);
    entry.writeUInt8(width >= 256 ? 0 : width, 0);
    entry.writeUInt8(height >= 256 ? 0 : height, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    bodies.push(data);
    offset += data.length;
  }

  return Buffer.concat([header, ...entries, ...bodies]);
}

async function main() {
  await mkdir(ICONS_DIR, { recursive: true });

  const sizes: { name: string; size: number; maskable?: boolean }[] = [
    { name: "icon-192x192.png", size: 192 },
    { name: "icon-512x512.png", size: 512 },
    { name: "icon-192x192-maskable.png", size: 192, maskable: true },
    { name: "icon-512x512-maskable.png", size: 512, maskable: true },
    { name: "apple-touch-icon.png", size: 180 },
    { name: "favicon-32x32.png", size: 32 },
    { name: "favicon-16x16.png", size: 16 },
  ];

  const icoParts: { width: number; height: number; data: Buffer }[] = [];

  for (const { name, size, maskable } of sizes) {
    const data = maskable ? await resizeMaskable(size) : await resizeAny(size);
    await writeFile(path.join(ICONS_DIR, name), data);
    if (name.startsWith("favicon-")) {
      icoParts.push({ width: size, height: size, data });
    }
  }

  icoParts.sort((a, b) => a.width - b.width);
  await writeFile(path.join(ROOT, "favicon.ico"), encodeIco(icoParts));
  console.log("PWA icons written to public/icons/ and public/favicon.ico");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
