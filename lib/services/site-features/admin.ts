import type { Role } from "@prisma/client";

import { resolvePermissionSet } from "@/lib/auth/permissions/resolve";
import {
  listSiteFeatures,
  setSiteFeatureEnabled,
} from "@/lib/services/site-features";
import {
  isSiteFeatureKey,
  SITE_FEATURE_LABELS_FA,
  type SiteFeatureKey,
} from "@/lib/constants/site-features";

export class SiteFeatureServiceError extends Error {
  constructor(
    message: string,
    public readonly code: "FORBIDDEN" | "VALIDATION",
  ) {
    super(message);
    this.name = "SiteFeatureServiceError";
  }
}

type Actor = { id: string; role: Role; appRoleId?: string | null };

function assertSuperAdmin(actor: Actor) {
  if (actor.role !== "SUPER_ADMIN") {
    throw new SiteFeatureServiceError("Forbidden", "FORBIDDEN");
  }
}

export async function listSiteFeaturesForAdmin(actor: Actor) {
  assertSuperAdmin(actor);
  const rows = await listSiteFeatures();
  return rows.map((row) => ({
    ...row,
    labelFa: SITE_FEATURE_LABELS_FA[row.key],
  }));
}

export async function updateSiteFeatureForAdmin(
  actor: Actor,
  key: string,
  enabled: boolean,
) {
  assertSuperAdmin(actor);
  if (!isSiteFeatureKey(key)) {
    throw new SiteFeatureServiceError("Invalid feature", "VALIDATION");
  }
  await setSiteFeatureEnabled(key as SiteFeatureKey, enabled, actor.id);
  // Touch resolver path so SA still has full set even after cache bust.
  await resolvePermissionSet(actor);
  return listSiteFeaturesForAdmin(actor);
}
