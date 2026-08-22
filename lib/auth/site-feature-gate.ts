import { headers } from "next/headers";
import { NextResponse } from "next/server";
import type { Role } from "@prisma/client";

import { resolveSiteFeatureForPath } from "@/lib/constants/site-feature-routes";
import { isSiteFeatureEnabled } from "@/lib/services/site-features";

export const SITE_FEATURE_DISABLED_MESSAGE_FA =
  "این امکان سایت غیرفعال است.";

export const SITE_FEATURE_PATHNAME_HEADER = "x-pathname";

export function isSuperAdminRole(role: Role): boolean {
  return role === "SUPER_ADMIN";
}

/**
 * Non–super-admin actors may not enter a path whose site feature is off.
 * Unmapped paths are allowed (dashboard, profile, tasks, search, …).
 */
export async function isPathAllowedBySiteFeatures(
  role: Role,
  pathname: string,
): Promise<boolean> {
  if (isSuperAdminRole(role)) return true;
  const feature = resolveSiteFeatureForPath(pathname);
  if (!feature) return true;
  return isSiteFeatureEnabled(feature);
}

export async function readRequestPathname(): Promise<string> {
  return (await headers()).get(SITE_FEATURE_PATHNAME_HEADER) ?? "";
}

export async function isCurrentPathAllowedBySiteFeatures(
  role: Role,
): Promise<boolean> {
  const pathname = await readRequestPathname();
  if (!pathname) return true;
  return isPathAllowedBySiteFeatures(role, pathname);
}

export function siteFeatureDisabledResponse(): NextResponse {
  return NextResponse.json(
    {
      error: "FEATURE_DISABLED",
      message: SITE_FEATURE_DISABLED_MESSAGE_FA,
    },
    { status: 403 },
  );
}
