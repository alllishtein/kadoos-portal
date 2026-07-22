/**
 * Automated verification for RBAC M3 (ADR-037).
 * Custom AppRole with payroll/ops/audit/notifications/website/dashboard keys
 * must pass service gates and expose matching dashboard widgets + nav.
 *
 * Run: npx tsx scripts/verify-rbac-m3.ts
 */
import "dotenv/config";

import { PrismaClient } from "@prisma/client";

import { APP_NAV_ITEMS } from "../lib/constants/app-nav";
import { seedSystemAppRoles } from "../lib/auth/permissions/seed-system-roles";
import { resolvePermissionSet } from "../lib/auth/permissions/resolve";
import { hasAuditAdminAccess } from "../lib/services/audit/permissions";
import { getDashboardWidgetsForActor } from "../lib/services/dashboard/widgets";
import { hasNotificationAdminAccess } from "../lib/services/notifications/permissions";
import {
  hasMissionAccess,
  hasSiteVisitAccess,
} from "../lib/services/operations/permissions";
import { hasPayrollAdminAccess } from "../lib/services/payroll/permissions";
import { canSearchType } from "../lib/services/search/permissions";
import { canAccessWebsiteCmsAsync } from "../lib/services/website/permissions";

const prisma = new PrismaClient();

const ROLE_CODE = "custom.verify_ops_platform";
const USER_MOBILE = "09129999002";

type Check = { name: string; ok: boolean; detail?: string };

function navVisible(permissions: Set<string>, href: string): boolean {
  const item = APP_NAV_ITEMS.find((n) => n.href === href);
  if (!item || !item.enabled) return false;
  if (!item.anyOf) return true;
  return item.anyOf.some((k) => permissions.has(k));
}

async function main() {
  const checks: Check[] = [];
  const fail = (name: string, detail?: string) => {
    checks.push({ name, ok: false, detail });
  };
  const pass = (name: string, detail?: string) => {
    checks.push({ name, ok: true, detail });
  };

  await seedSystemAppRoles(prisma);

  const permissionKeys = [
    "payroll.admin",
    "payroll.self",
    "ops.missions",
    "ops.site_visits",
    "ops.reports",
    "notifications.self",
    "notifications.admin",
    "audit.read",
    "audit.export",
    "website.admin",
    "search.global",
    "dashboard.payroll",
    "dashboard.operations",
    "tickets.read_own",
    "tickets.create",
  ];

  const appRole = await prisma.appRole.upsert({
    where: { code: ROLE_CODE },
    update: {
      nameFa: "اپراتور پلتفرم (verify M3)",
      isActive: true,
      isSystem: false,
      compatibilityRole: "EXTERNAL_USER",
    },
    create: {
      code: ROLE_CODE,
      nameFa: "اپراتور پلتفرم (verify M3)",
      description: "Automated M3 verification role",
      isSystem: false,
      isActive: true,
      compatibilityRole: "EXTERNAL_USER",
    },
  });

  await prisma.appRolePermission.deleteMany({ where: { appRoleId: appRole.id } });
  await prisma.appRolePermission.createMany({
    data: permissionKeys.map((permissionKey) => ({
      appRoleId: appRole.id,
      permissionKey,
    })),
  });
  pass("custom AppRole upsert + matrix", appRole.id);

  const user = await prisma.user.upsert({
    where: { mobile: USER_MOBILE },
    update: {
      name: "Verify Ops Platform",
      isActive: true,
      role: "EXTERNAL_USER",
      appRoleId: appRole.id,
      accountKind: "ENGINEER",
    },
    create: {
      mobile: USER_MOBILE,
      name: "Verify Ops Platform",
      isActive: true,
      role: "EXTERNAL_USER",
      appRoleId: appRole.id,
      accountKind: "ENGINEER",
    },
  });
  pass("user assigned appRoleId", user.id);

  const actor = {
    id: user.id,
    role: user.role,
    appRoleId: user.appRoleId,
  };

  const set = await resolvePermissionSet(actor);
  const missing = permissionKeys.filter((k) => !set.has(k as never));
  if (missing.length === 0) pass("resolvePermissionSet includes grants");
  else fail("resolvePermissionSet includes grants", missing.join(","));

  if (await hasPayrollAdminAccess(actor)) pass("hasPayrollAdminAccess");
  else fail("hasPayrollAdminAccess");

  if (await hasMissionAccess(actor)) pass("hasMissionAccess");
  else fail("hasMissionAccess");

  if (await hasSiteVisitAccess(actor)) pass("hasSiteVisitAccess");
  else fail("hasSiteVisitAccess");

  if (await hasAuditAdminAccess(actor)) pass("hasAuditAdminAccess");
  else fail("hasAuditAdminAccess");

  if (await hasNotificationAdminAccess(actor)) pass("hasNotificationAdminAccess");
  else fail("hasNotificationAdminAccess");

  if (await canAccessWebsiteCmsAsync(actor)) pass("canAccessWebsiteCmsAsync");
  else fail("canAccessWebsiteCmsAsync");

  if (await canSearchType(actor, "PAYROLL_RUN")) pass("canSearchType PAYROLL_RUN");
  else fail("canSearchType PAYROLL_RUN");

  if (await canSearchType(actor, "MISSION")) pass("canSearchType MISSION");
  else fail("canSearchType MISSION");

  if (await canSearchType(actor, "AUDIT_EVENT")) pass("canSearchType AUDIT_EVENT");
  else fail("canSearchType AUDIT_EVENT");

  if (!(await canSearchType(actor, "TRANSACTION"))) {
    pass("finance search denied without finance.read");
  } else fail("finance search denied without finance.read");

  const widgets = await getDashboardWidgetsForActor(actor);
  const widgetIds = new Set(widgets.map((w) => w.id));
  if (widgetIds.has("payroll") && widgetIds.has("operations")) {
    pass("dashboard widgets payroll+operations");
  } else fail("dashboard widgets payroll+operations", [...widgetIds].join(","));

  if (!widgetIds.has("finance") && !widgetIds.has("recruitment")) {
    pass("dashboard widgets finance/recruitment hidden");
  } else fail("dashboard widgets finance/recruitment hidden");

  const perms = new Set([...set]);
  if (navVisible(perms, "/admin/payroll")) pass("nav payroll visible");
  else fail("nav payroll visible");
  if (navVisible(perms, "/admin/missions")) pass("nav missions visible");
  else fail("nav missions visible");
  if (navVisible(perms, "/admin/audit")) pass("nav audit visible");
  else fail("nav audit visible");
  if (navVisible(perms, "/admin/notifications/deliveries")) {
    pass("nav notification deliveries visible");
  } else fail("nav notification deliveries visible");
  if (navVisible(perms, "/admin/website")) pass("nav website visible");
  else fail("nav website visible");
  if (!navVisible(perms, "/admin/financial")) pass("nav finance hidden");
  else fail("nav finance hidden");

  // Negative: plain EXTERNAL_USER without AppRole
  const plain = {
    id: "plain",
    role: "EXTERNAL_USER" as const,
    appRoleId: null,
  };
  if (!(await hasPayrollAdminAccess(plain))) pass("EXTERNAL_USER payroll denied");
  else fail("EXTERNAL_USER payroll denied");
  if (!(await hasMissionAccess(plain))) pass("EXTERNAL_USER missions denied");
  else fail("EXTERNAL_USER missions denied");
  if (!(await hasAuditAdminAccess(plain))) pass("EXTERNAL_USER audit denied");
  else fail("EXTERNAL_USER audit denied");

  // Cleanup
  await prisma.user.delete({ where: { id: user.id } }).catch(() => undefined);
  await prisma.appRolePermission.deleteMany({ where: { appRoleId: appRole.id } });
  await prisma.appRole.delete({ where: { id: appRole.id } }).catch(() => undefined);
  pass("cleanup");

  const failed = checks.filter((c) => !c.ok);
  for (const c of checks) {
    console.log(`${c.ok ? "PASS" : "FAIL"}  ${c.name}${c.detail ? ` — ${c.detail}` : ""}`);
  }
  console.log(`\n${checks.length - failed.length}/${checks.length} PASS`);
  if (failed.length) process.exit(1);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
