/**
 * Path → site-feature map smoke checks (no DB).
 * Run: npx tsx scripts/verify-site-feature-routes.ts
 */

import { resolveSiteFeatureForPath } from "@/lib/constants/site-feature-routes";

const cases: Array<{ path: string; feature: string | null }> = [
  { path: "/admin/financial", feature: "finance" },
  { path: "/admin/financial/forecast", feature: "finance" },
  { path: "/api/admin/financial/123/void", feature: "finance" },
  { path: "/tickets", feature: "tickets" },
  { path: "/tickets/abc", feature: "tickets" },
  { path: "/api/tickets/abc/replies", feature: "tickets" },
  { path: "/admin/website/forms", feature: "forms" },
  { path: "/admin/website/forms/1", feature: "forms" },
  { path: "/admin/website", feature: "website" },
  { path: "/admin/website/posts", feature: "website" },
  { path: "/admin/analytics", feature: "website" },
  { path: "/admin/users/roles", feature: "rbac" },
  { path: "/admin/users/roles/new", feature: "rbac" },
  { path: "/admin/users", feature: "users" },
  { path: "/admin/user-guides", feature: null },
  { path: "/dashboard", feature: null },
  { path: "/tasks", feature: null },
  { path: "/api/team-tasks", feature: "team_tasks" },
  { path: "/api/team-tasks/abc/files", feature: "team_tasks" },
  { path: "/profile", feature: null },
  { path: "/api/website/newsletter/subscribe", feature: null },
  { path: "/api/health", feature: null },
  { path: "/admin/site-features", feature: null },
  { path: "/messenger/room-1", feature: "messenger" },
  { path: "/payroll", feature: "payroll" },
  { path: "/admin/payroll/runs/1", feature: "payroll" },
];

let failed = 0;
for (const test of cases) {
  const actual = resolveSiteFeatureForPath(test.path);
  if (actual !== test.feature) {
    failed += 1;
    console.error(`FAIL ${test.path}`, { expected: test.feature, actual });
  } else {
    console.log(`OK   ${test.path} → ${actual ?? "ungated"}`);
  }
}

if (failed > 0) {
  console.error(`\n${failed} site-feature route check(s) failed.`);
  process.exit(1);
}

console.log("\nAll site-feature route map checks passed.");
