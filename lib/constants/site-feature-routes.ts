import type { SiteFeatureKey } from "@/lib/constants/site-features";

/**
 * Longest-prefix map: authenticated app + admin API paths → site feature.
 * Public marketing `/api/website/*` and unmapped routes are not gated here.
 * SUPER_ADMIN bypasses the gate at the caller (layout / session actor).
 */
export const SITE_FEATURE_PATH_PREFIXES: ReadonlyArray<{
  prefix: string;
  feature: SiteFeatureKey;
}> = [
  { prefix: "/admin/website/forms", feature: "forms" },
  { prefix: "/api/admin/website/forms", feature: "forms" },
  { prefix: "/admin/website", feature: "website" },
  { prefix: "/api/admin/website", feature: "website" },
  { prefix: "/admin/analytics", feature: "website" },
  { prefix: "/api/admin/analytics", feature: "website" },
  { prefix: "/admin/financial", feature: "finance" },
  { prefix: "/api/admin/financial", feature: "finance" },
  { prefix: "/admin/payroll", feature: "payroll" },
  { prefix: "/api/admin/payroll", feature: "payroll" },
  { prefix: "/payroll", feature: "payroll" },
  { prefix: "/api/payroll", feature: "payroll" },
  { prefix: "/admin/missions", feature: "operations" },
  { prefix: "/admin/site-visits", feature: "operations" },
  { prefix: "/admin/operations", feature: "operations" },
  { prefix: "/api/admin/missions", feature: "operations" },
  { prefix: "/api/admin/site-visits", feature: "operations" },
  { prefix: "/api/admin/operations", feature: "operations" },
  { prefix: "/admin/organizations", feature: "organizations" },
  { prefix: "/api/admin/organizations", feature: "organizations" },
  { prefix: "/admin/users/roles", feature: "rbac" },
  { prefix: "/api/admin/users/roles", feature: "rbac" },
  { prefix: "/admin/users", feature: "users" },
  { prefix: "/api/admin/users", feature: "users" },
  { prefix: "/admin/audit", feature: "audit" },
  { prefix: "/api/admin/audit", feature: "audit" },
  { prefix: "/admin/recruitment", feature: "recruitment" },
  { prefix: "/api/admin/recruitment", feature: "recruitment" },
  { prefix: "/cooperate", feature: "recruitment" },
  { prefix: "/api/recruitment", feature: "recruitment" },
  { prefix: "/tickets", feature: "tickets" },
  { prefix: "/api/tickets", feature: "tickets" },
  { prefix: "/admin/messenger", feature: "messenger" },
  { prefix: "/messenger", feature: "messenger" },
  { prefix: "/api/messenger", feature: "messenger" },
  { prefix: "/admin/notifications", feature: "notifications" },
  { prefix: "/notifications", feature: "notifications" },
  { prefix: "/api/admin/notifications", feature: "notifications" },
  { prefix: "/api/notifications", feature: "notifications" },
  { prefix: "/api/team-tasks", feature: "team_tasks" },
];

function pathMatchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/** Map a request path to the site feature that must be enabled, if any. */
export function resolveSiteFeatureForPath(
  pathname: string,
): SiteFeatureKey | null {
  const path = (pathname.split("?")[0] ?? pathname).trim();
  if (!path) return null;
  for (const row of SITE_FEATURE_PATH_PREFIXES) {
    if (pathMatchesPrefix(path, row.prefix)) return row.feature;
  }
  return null;
}
