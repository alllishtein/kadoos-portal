/**
 * CDN-ready public media URL abstraction (Sprint 14).
 * When WEBSITE_CDN_BASE_URL (or WebsiteSetting key website.cdnBaseUrl) is set,
 * public URLs point at the CDN; otherwise the origin media route is used.
 */

import { prisma } from "@/lib/db/prisma";

const SETTING_KEY = "website.cdnBaseUrl";

let cachedBase: { value: string | null; at: number } | null = null;
const CACHE_MS = 30_000;

function envCdnBase(): string | null {
  const raw = process.env.WEBSITE_CDN_BASE_URL?.trim();
  if (!raw) return null;
  return raw.replace(/\/+$/, "");
}

async function settingCdnBase(): Promise<string | null> {
  const now = Date.now();
  if (cachedBase && now - cachedBase.at < CACHE_MS) {
    return cachedBase.value;
  }
  try {
    const row = await prisma.websiteSetting.findUnique({
      where: { key: SETTING_KEY },
      select: { value: true },
    });
    let value: string | null = null;
    if (typeof row?.value === "string") {
      value = row.value.trim().replace(/\/+$/, "") || null;
    } else if (
      row?.value &&
      typeof row.value === "object" &&
      !Array.isArray(row.value) &&
      "url" in row.value &&
      typeof (row.value as { url: unknown }).url === "string"
    ) {
      value =
        (row.value as { url: string }).url.trim().replace(/\/+$/, "") || null;
    }
    cachedBase = { value, at: now };
    return value;
  } catch {
    cachedBase = { value: null, at: now };
    return null;
  }
}

/** Origin fallback path (always available). */
export function originMediaUrl(mediaId: string): string {
  return `/api/website/media/${mediaId}`;
}

/**
 * Resolve the public URL for a WebsiteMedia id.
 * Prefer CDN base + path pattern; fall back to origin route.
 */
export async function resolveCdnMediaUrl(
  mediaId: string,
  opts?: { storagePath?: string | null },
): Promise<string> {
  const base = envCdnBase() ?? (await settingCdnBase());
  if (!base) {
    return originMediaUrl(mediaId);
  }
  // CDN convention: {base}/website-media/{id} or rewrite of storage path
  if (opts?.storagePath?.startsWith("website")) {
    const path = opts.storagePath.replace(/^\/+/, "");
    return `${base}/${path}`;
  }
  return `${base}/website-media/${mediaId}`;
}

/** Sync helper when CDN env is known (no DB). Prefer async resolveCdnMediaUrl. */
export function publicMediaUrl(mediaId: string): string {
  const base = envCdnBase();
  if (base) return `${base}/website-media/${mediaId}`;
  return originMediaUrl(mediaId);
}

export function clearCdnBaseCache() {
  cachedBase = null;
}
