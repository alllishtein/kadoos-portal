/**
 * Smoke checks for Today's Activity ACL composition (ADR-042).
 * Run: npx tsx scripts/verify-dashboard-today-activity.ts
 */

import type { Role } from "@prisma/client";

import { LEGACY_ROLE_PERMISSIONS } from "@/lib/auth/permissions/legacy-map";
import type { PermissionKey } from "@/lib/auth/permissions/catalog";

type ActorLike = { role: Role; permissions: ReadonlySet<PermissionKey> };

function canPageViews(actor: ActorLike): boolean {
  if (actor.role === "SUPER_ADMIN") return true;
  return (
    actor.permissions.has("website.admin") ||
    actor.permissions.has("website.forms")
  );
}

function canSignups(actor: ActorLike): boolean {
  return actor.permissions.has("users.read");
}

function canTickets(actor: ActorLike): boolean {
  return actor.permissions.has("dashboard.tickets");
}

function hasWidget(actor: ActorLike): boolean {
  return canPageViews(actor) || canSignups(actor) || canTickets(actor);
}

function pack(role: Role): ActorLike {
  return {
    role,
    permissions: new Set(LEGACY_ROLE_PERMISSIONS[role]),
  };
}

const cases: Array<{
  role: Role;
  expectWidget: boolean;
  expectPageViews: boolean;
  expectSignups: boolean;
  expectTickets: boolean;
}> = [
  {
    role: "SUPER_ADMIN",
    expectWidget: true,
    expectPageViews: true,
    expectSignups: true,
    expectTickets: true,
  },
  {
    role: "MANAGING_DIRECTOR",
    expectWidget: true,
    expectPageViews: true,
    expectSignups: true,
    expectTickets: true,
  },
  {
    role: "ACCOUNTANT",
    expectWidget: false,
    expectPageViews: false,
    expectSignups: false,
    expectTickets: false,
  },
  {
    role: "FIELD_INSPECTOR",
    expectWidget: false,
    expectPageViews: false,
    expectSignups: false,
    expectTickets: false,
  },
  {
    role: "CRM_SUPPORT_AGENT",
    expectWidget: true,
    expectPageViews: false,
    expectSignups: false,
    expectTickets: true,
  },
  {
    role: "HR_MANAGER",
    expectWidget: false,
    expectPageViews: false,
    expectSignups: false,
    expectTickets: false,
  },
  {
    role: "OPERATIONS_MANAGER",
    expectWidget: false,
    expectPageViews: false,
    expectSignups: false,
    expectTickets: false,
  },
];

let failed = 0;
for (const test of cases) {
  const actor = pack(test.role);
  const actual = {
    widget: hasWidget(actor),
    pageViews: canPageViews(actor),
    signups: canSignups(actor),
    tickets: canTickets(actor),
  };
  const ok =
    actual.widget === test.expectWidget &&
    actual.pageViews === test.expectPageViews &&
    actual.signups === test.expectSignups &&
    actual.tickets === test.expectTickets;
  if (!ok) {
    failed += 1;
    console.error(`FAIL ${test.role}`, { expected: test, actual });
  } else {
    console.log(`OK   ${test.role}`);
  }
}

if (failed > 0) {
  console.error(`\n${failed} case(s) failed`);
  process.exit(1);
}

console.log("\nAll today-activity ACL smoke checks passed.");
