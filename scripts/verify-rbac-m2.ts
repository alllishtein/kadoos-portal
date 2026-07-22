/**
 * Automated verification for RBAC M1/M2 (ADR-037).
 * Creates a custom AppRole, assigns it, asserts permission gates + nav visibility.
 * Cleans up the ephemeral user/role when done.
 *
 * Run: npx tsx scripts/verify-rbac-m2.ts
 */
import "dotenv/config";

import { PrismaClient } from "@prisma/client";

import { APP_NAV_ITEMS } from "../lib/constants/app-nav";
import { seedSystemAppRoles } from "../lib/auth/permissions/seed-system-roles";
import { resolvePermissionSet } from "../lib/auth/permissions/resolve";
import { hasCrmAdminAccess } from "../lib/services/crm-admin/permissions";
import { hasFinanceAccess } from "../lib/services/financial/permissions";
import { hasReviewAdminAccess } from "../lib/services/recruitment/review/permissions";
import { hasUserAdminAccess } from "../lib/services/user-admin/permissions";

const prisma = new PrismaClient();

const ROLE_CODE = "custom.verify_senior_architect";
const USER_MOBILE = "09129999001";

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

  const systemCount = await prisma.appRole.count({ where: { isSystem: true } });
  if (systemCount >= 10) pass("system AppRoles seeded", `count=${systemCount}`);
  else fail("system AppRoles seeded", `count=${systemCount}`);

  // Upsert custom role: senior architect pack (finance + org admin)
  const permissionKeys = [
    "finance.read",
    "finance.write",
    "finance.export",
    "org.companies",
    "org.projects",
    "org.departments",
    "tickets.read_own",
    "tickets.create",
    "notifications.self",
    "payroll.self",
    "dashboard.finance",
    "dashboard.organizations",
  ];

  const appRole = await prisma.appRole.upsert({
    where: { code: ROLE_CODE },
    update: {
      nameFa: "مهندس معمار ارشد (verify)",
      isActive: true,
      isSystem: false,
      compatibilityRole: "EXTERNAL_USER",
    },
    create: {
      code: ROLE_CODE,
      nameFa: "مهندس معمار ارشد (verify)",
      description: "Automated M2 verification role",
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
      name: "Verify Senior Architect",
      isActive: true,
      role: "EXTERNAL_USER",
      appRoleId: appRole.id,
      accountKind: "ENGINEER",
    },
    create: {
      mobile: USER_MOBILE,
      name: "Verify Senior Architect",
      isActive: true,
      role: "EXTERNAL_USER",
      appRoleId: appRole.id,
      accountKind: "ENGINEER",
    },
  });

  // Sync compatibility like assignAppRoleToUser
  await prisma.user.update({
    where: { id: user.id },
    data: {
      appRoleId: appRole.id,
      role: appRole.compatibilityRole,
    },
  });
  pass("user assigned custom AppRole", user.id);

  const actor = {
    id: user.id,
    role: appRole.compatibilityRole,
    appRoleId: appRole.id,
  };

  const set = await resolvePermissionSet(actor);
  for (const key of permissionKeys) {
    if (set.has(key as never)) pass(`permission present: ${key}`);
    else fail(`permission present: ${key}`);
  }
  if (!set.has("users.manage")) pass("users.manage denied (expected)");
  else fail("users.manage denied (expected)", "was granted");

  if (await hasFinanceAccess(actor)) pass("hasFinanceAccess");
  else fail("hasFinanceAccess");

  if (await hasCrmAdminAccess(actor)) pass("hasCrmAdminAccess");
  else fail("hasCrmAdminAccess");

  if (!(await hasUserAdminAccess(actor))) pass("hasUserAdminAccess denied");
  else fail("hasUserAdminAccess denied", "was granted");

  if (!(await hasReviewAdminAccess(actor))) pass("hasReviewAdminAccess denied");
  else fail("hasReviewAdminAccess denied", "was granted");

  if (navVisible(set as Set<string>, "/admin/financial")) {
    pass("nav: مالی visible");
  } else fail("nav: مالی visible");

  if (navVisible(set as Set<string>, "/admin/organizations/departments")) {
    pass("nav: دپارتمان‌ها visible");
  } else fail("nav: دپارتمان‌ها visible");

  if (!navVisible(set as Set<string>, "/admin/users")) {
    pass("nav: کاربران hidden");
  } else fail("nav: کاربران hidden", "was visible");

  if (!navVisible(set as Set<string>, "/admin/recruitment")) {
    pass("nav: همکاری‌ها hidden");
  } else fail("nav: همکاری‌ها hidden", "was visible");

  // Negative control: portal user with no appRole / EXTERNAL legacy only
  const plain = {
    id: "plain",
    role: "EXTERNAL_USER" as const,
    appRoleId: null,
  };
  if (!(await hasFinanceAccess(plain))) pass("EXTERNAL_USER finance denied");
  else fail("EXTERNAL_USER finance denied");

  // Cleanup
  await prisma.user.delete({ where: { id: user.id } }).catch(() => undefined);
  await prisma.appRolePermission.deleteMany({ where: { appRoleId: appRole.id } });
  await prisma.appRole.delete({ where: { id: appRole.id } }).catch(() => undefined);
  pass("cleanup ephemeral user/role");

  const failed = checks.filter((c) => !c.ok);
  console.log("\n=== RBAC M2 verification ===");
  for (const c of checks) {
    const mark = c.ok ? "PASS" : "FAIL";
    console.log(`${mark}  ${c.name}${c.detail ? ` — ${c.detail}` : ""}`);
  }
  console.log(
    `\nSummary: ${checks.length - failed.length}/${checks.length} passed`,
  );

  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
