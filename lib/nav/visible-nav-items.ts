import type { NavItem } from "@/lib/constants/app-nav";
import { APP_NAV_ITEMS } from "@/lib/constants/app-nav";

export type NavVisibilityContext = {
  permissions: string[];
  enabledFeatures: string[];
  isSuperAdmin?: boolean;
  websiteCmsAccess?: boolean;
};

/**
 * Same ACL gates as AppSidebar — UX only; services still re-check (ADR-004).
 */
export function isNavItemVisible(
  item: NavItem,
  ctx: NavVisibilityContext,
): boolean {
  const set = new Set(ctx.permissions);
  const features = new Set(ctx.enabledFeatures);
  const isSuperAdmin = ctx.isSuperAdmin ?? false;
  const websiteCmsAccess = ctx.websiteCmsAccess ?? false;

  if (item.superAdminOnly && !isSuperAdmin) {
    return false;
  }
  if (!item.enabled) {
    return false;
  }

  const roleAllowed = !item.anyOf || item.anyOf.some((key) => set.has(key));
  const websiteNavAllowed =
    item.href.startsWith("/admin/website") && websiteCmsAccess;
  const featureAllowed =
    isSuperAdmin || !item.feature || features.has(item.feature);

  if (item.superAdminOnly) {
    return isSuperAdmin && featureAllowed;
  }
  return (roleAllowed || websiteNavAllowed) && featureAllowed;
}

export function getVisibleNavItems(ctx: NavVisibilityContext): NavItem[] {
  return APP_NAV_ITEMS.filter((item) => isNavItemVisible(item, ctx));
}

/** Preferred bottom-nav order (max ~4 primary + optional More). */
export const BOTTOM_NAV_PREFERRED_HREFS = [
  "/dashboard",
  "/tickets",
  "/messenger",
  "/notifications",
  "/profile",
] as const;

export type BottomNavSlot =
  | { kind: "item"; item: NavItem }
  | { kind: "more" };

/**
 * Build up to 5 bottom slots from visible APP_NAV_ITEMS.
 * If anything remains outside the primary picks, last slot is "More".
 */
export function getBottomNavSlots(ctx: NavVisibilityContext): BottomNavSlot[] {
  const visible = getVisibleNavItems(ctx);
  const byHref = new Map(visible.map((item) => [item.href, item]));

  const preferred = BOTTOM_NAV_PREFERRED_HREFS.map((href) => byHref.get(href)).filter(
    (item): item is NavItem => Boolean(item),
  );

  const primaryHrefs = new Set(preferred.map((item) => item.href));
  const hasOverflow = visible.some((item) => !primaryHrefs.has(item.href));

  if (hasOverflow) {
    const primary = preferred.slice(0, 4);
    return [...primary.map((item) => ({ kind: "item" as const, item })), { kind: "more" }];
  }

  return preferred.slice(0, 5).map((item) => ({ kind: "item" as const, item }));
}
