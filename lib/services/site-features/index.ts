import { prisma } from "@/lib/db/prisma";
import {
  DEFAULT_ENABLED_SITE_FEATURES,
  FEATURE_PERMISSION_MAP,
  SITE_FEATURE_KEYS,
  type SiteFeatureKey,
} from "@/lib/constants/site-features";
import type { PermissionKey } from "@/lib/auth/permissions/catalog";

let cache: { at: number; enabled: ReadonlySet<SiteFeatureKey> } | null = null;
const CACHE_MS = 5_000;

export function invalidateSiteFeatureCache() {
  cache = null;
}

export async function ensureSiteFeatureDefaults(): Promise<void> {
  const existing = await prisma.siteFeatureFlag.findMany({
    select: { key: true },
  });
  const have = new Set(existing.map((row) => row.key));
  const enabledSet = new Set<string>(DEFAULT_ENABLED_SITE_FEATURES);
  const missing = SITE_FEATURE_KEYS.filter((key) => !have.has(key));
  if (missing.length === 0) return;

  await prisma.siteFeatureFlag.createMany({
    data: missing.map((key) => ({
      key,
      enabled: enabledSet.has(key),
      updatedAt: new Date(),
    })),
    skipDuplicates: true,
  });
  invalidateSiteFeatureCache();
}

export async function getEnabledSiteFeatures(): Promise<
  ReadonlySet<SiteFeatureKey>
> {
  if (cache && Date.now() - cache.at < CACHE_MS) {
    return cache.enabled;
  }

  await ensureSiteFeatureDefaults();
  const rows = await prisma.siteFeatureFlag.findMany({
    where: { enabled: true },
    select: { key: true },
  });
  const enabled = new Set(
    rows
      .map((row) => row.key)
      .filter((key): key is SiteFeatureKey =>
        (SITE_FEATURE_KEYS as readonly string[]).includes(key),
      ),
  );
  cache = { at: Date.now(), enabled };
  return enabled;
}

export async function listSiteFeatures() {
  await ensureSiteFeatureDefaults();
  const rows = await prisma.siteFeatureFlag.findMany({
    orderBy: { key: "asc" },
  });
  const byKey = new Map(rows.map((row) => [row.key, row]));
  return SITE_FEATURE_KEYS.map((key) => {
    const row = byKey.get(key);
    return {
      key,
      enabled: row?.enabled ?? DEFAULT_ENABLED_SITE_FEATURES.includes(key),
      updatedAt: row?.updatedAt ?? null,
      updatedById: row?.updatedById ?? null,
    };
  });
}

export async function setSiteFeatureEnabled(
  key: SiteFeatureKey,
  enabled: boolean,
  actorId: string,
) {
  await prisma.siteFeatureFlag.upsert({
    where: { key },
    create: {
      key,
      enabled,
      updatedById: actorId,
      updatedAt: new Date(),
    },
    update: {
      enabled,
      updatedById: actorId,
      updatedAt: new Date(),
    },
  });
  invalidateSiteFeatureCache();
}

/** Permission keys allowed by currently enabled site features. */
export async function getPermissionKeysAllowedByFeatures(): Promise<
  ReadonlySet<PermissionKey>
> {
  const enabled = await getEnabledSiteFeatures();
  const allowed = new Set<PermissionKey>();
  // Always allow search for any authenticated staff with it in role pack.
  allowed.add("search.global");
  // Personal Tasks (L1): universal productivity — not feature-flag gated.
  allowed.add("tasks.self");
  for (const key of SITE_FEATURE_KEYS) {
    if (!enabled.has(key)) continue;
    for (const perm of FEATURE_PERMISSION_MAP[key]) {
      allowed.add(perm);
    }
  }
  return allowed;
}

export async function isSiteFeatureEnabled(
  key: SiteFeatureKey,
): Promise<boolean> {
  const enabled = await getEnabledSiteFeatures();
  return enabled.has(key);
}
