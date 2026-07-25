import type { Role } from "@prisma/client";

import {
  isModuleLicensed,
  type LicenseSnapshot,
} from "@/lib/services/licensing";

import {
  APP_LANDING_SEARCH,
  APP_NAV_ITEMS,
  type AppNavItem,
} from "./app-nav-items";

/** Neutral empty state when no licensed module matches the actor's role. */
export const APP_NO_MODULES_ROUTE = "/welcome";

export type AppLandingActor = {
  id: string;
  role: Role;
};

function isNavItemAccessible(
  item: AppNavItem,
  actor: AppLandingActor,
  snapshot: LicenseSnapshot,
  seenModules: Set<string>,
): boolean {
  if (!item.enabled) return false;
  if (!item.licenseModule) return false;
  if (!isModuleLicensed(snapshot, item.licenseModule)) return false;
  if (item.roles && !item.roles.includes(actor.role)) return false;
  if (seenModules.has(item.licenseModule)) return false;
  return true;
}

function firstLicensedNavHref(
  items: readonly AppNavItem[],
  actor: AppLandingActor,
  snapshot: LicenseSnapshot,
): string | null {
  const seenModules = new Set<string>();
  for (const item of items) {
    if (!isNavItemAccessible(item, actor, snapshot, seenModules)) continue;
    seenModules.add(item.licenseModule!);
    return item.href;
  }
  return null;
}

/**
 * Resolve the post-login / default app entry route from license + role.
 * UX only — service-layer asserts remain authoritative.
 */
export function resolveAppLandingRoute(
  actor: AppLandingActor,
  snapshot: LicenseSnapshot,
): string {
  if (!snapshot.active) {
    if (actor.role === "SUPER_ADMIN") return "/admin/license";
    return APP_NO_MODULES_ROUTE;
  }

  const fromSidebar = firstLicensedNavHref(APP_NAV_ITEMS, actor, snapshot);
  if (fromSidebar) return fromSidebar;

  const fromSearch = firstLicensedNavHref(
    [APP_LANDING_SEARCH],
    actor,
    snapshot,
  );
  if (fromSearch) return fromSearch;

  return APP_NO_MODULES_ROUTE;
}

/**
 * When no explicit callbackUrl was provided, use license-aware landing instead
 * of hardcoded /dashboard.
 */
export function resolvePostLoginRedirect(
  callbackUrl: string | undefined,
  actor: AppLandingActor,
  snapshot: LicenseSnapshot,
): string {
  if (callbackUrl) return callbackUrl;
  return resolveAppLandingRoute(actor, snapshot);
}
