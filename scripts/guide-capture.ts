/**
 * User-guide screenshot helper (local only).
 * Creates/uses temporary guide accounts, captures Playwright shots, cleans up.
 *
 * Usage examples:
 *   npx tsx scripts/guide-capture.ts --role EXTERNAL_USER
 *   npx tsx scripts/guide-capture.ts --role ALL_SMALL
 */
import "dotenv/config";
import fs from "fs";
import path from "path";
import { chromium, type Page } from "playwright";
import { PrismaClient, Role, type SiteFeatureFlag } from "@prisma/client";

import { hashPassword } from "../lib/auth/password";
import { SYSTEM_APP_ROLE_CODES } from "../lib/auth/permissions/legacy-map";

const BASE = process.env.GUIDE_BASE_URL ?? "http://localhost:3000";
const GUIDE_PASSWORD = "GuideCapture1!";
const OUT_ROOT = path.join(process.cwd(), "راهنمای کاربری", "تصاویر");

/** Temporary mobiles reserved for guide capture (never seed defaults). */
const GUIDE_MOBILES: Partial<Record<Role, string>> = {
  EXTERNAL_USER: "09128888001",
  COLLABORATING_ENGINEER: "09128888002",
  DEPARTMENT_LEADER: "09128888003",
  FIELD_INSPECTOR: "09128888004",
  CRM_SUPPORT_AGENT: "09128888005",
  ACCOUNTANT: "09128888006",
  HR_MANAGER: "09128888007",
  FINANCE_MANAGER: "09128888008",
  OPERATIONS_MANAGER: "09128888009",
  MANAGING_DIRECTOR: "09128888010",
  SUPER_ADMIN: "09128888011",
};

const ROLE_FOLDER: Record<Role, string> = {
  EXTERNAL_USER: "کاربر-بیرونی",
  COLLABORATING_ENGINEER: "مهندس-همکار",
  DEPARTMENT_LEADER: "مسئول-دپارتمان",
  FIELD_INSPECTOR: "ناظر-کارگاهی",
  CRM_SUPPORT_AGENT: "پشتیبان-CRM",
  ACCOUNTANT: "حسابدار",
  HR_MANAGER: "مدیر-منابع-انسانی",
  FINANCE_MANAGER: "مدیر-مالی",
  OPERATIONS_MANAGER: "مدیر-عملیات",
  MANAGING_DIRECTOR: "مدیرعامل",
  SUPER_ADMIN: "مدیر-ارشد",
};

const FEATURES_NEEDED: Partial<Record<Role, string[]>> = {
  EXTERNAL_USER: ["tickets", "recruitment", "notifications"],
  COLLABORATING_ENGINEER: ["tickets", "recruitment", "notifications", "messenger"],
  DEPARTMENT_LEADER: ["tickets", "notifications", "messenger", "payroll"],
  FIELD_INSPECTOR: ["operations", "notifications", "messenger", "payroll"],
  CRM_SUPPORT_AGENT: ["tickets", "recruitment", "notifications", "messenger"],
  ACCOUNTANT: ["finance", "payroll", "notifications", "messenger"],
  HR_MANAGER: ["organizations", "payroll", "notifications", "messenger"],
  FINANCE_MANAGER: ["finance", "payroll", "notifications", "messenger"],
  OPERATIONS_MANAGER: ["operations", "notifications", "messenger", "payroll"],
  MANAGING_DIRECTOR: [
    "tickets",
    "recruitment",
    "organizations",
    "users",
    "rbac",
    "forms",
    "finance",
    "payroll",
    "operations",
    "audit",
    "website",
    "notifications",
    "messenger",
  ],
  SUPER_ADMIN: [
    "tickets",
    "recruitment",
    "organizations",
    "users",
    "rbac",
    "forms",
    "finance",
    "payroll",
    "operations",
    "audit",
    "website",
    "notifications",
    "messenger",
  ],
};

type Shot = { name: string; path: string; waitMs?: number };

const prisma = new PrismaClient();

function argRole(): string {
  const i = process.argv.indexOf("--role");
  return i >= 0 ? process.argv[i + 1] : "";
}

async function ensureAppRole(role: Role) {
  const code = SYSTEM_APP_ROLE_CODES[role];
  const appRole = await prisma.appRole.findUnique({ where: { code } });
  if (!appRole) {
    throw new Error(`Missing system AppRole ${code} — run seedSystemAppRoles`);
  }
  return appRole;
}

async function ensureGuideUser(role: Role) {
  const mobile = GUIDE_MOBILES[role];
  if (!mobile) throw new Error(`No guide mobile for ${role}`);
  const appRole = await ensureAppRole(role);
  const passwordHash = await hashPassword(GUIDE_PASSWORD);
  const name = `راهنما موقت ${ROLE_FOLDER[role]}`;

  const user = await prisma.user.upsert({
    where: { mobile },
    update: {
      name,
      role,
      appRoleId: appRole.id,
      isActive: true,
      passwordHash,
      passwordLoginEnabled: true,
      passwordUpdatedAt: new Date(),
      passwordFailedCount: 0,
      passwordLockedUntil: null,
    },
    create: {
      mobile,
      name,
      role,
      appRoleId: appRole.id,
      isActive: true,
      passwordHash,
      passwordLoginEnabled: true,
      passwordUpdatedAt: new Date(),
    },
  });

  // DEPARTMENT_LEADER needs operator membership for dept tickets to be useful
  if (role === "DEPARTMENT_LEADER") {
    const general = await prisma.department.findUnique({
      where: { slug: "general" },
    });
    if (general) {
      await prisma.departmentOperator.upsert({
        where: {
          departmentId_userId: {
            departmentId: general.id,
            userId: user.id,
          },
        },
        update: {},
        create: { departmentId: general.id, userId: user.id },
      });
    }
  }

  if (role === "FIELD_INSPECTOR") {
    const project = await prisma.project.findFirst({
      where: { code: "DEMO-001" },
    });
    if (project) {
      await prisma.projectAssignment.upsert({
        where: {
          projectId_userId: { projectId: project.id, userId: user.id },
        },
        update: {},
        create: { projectId: project.id, userId: user.id },
      });
    }
  }

  // Self-payroll pages need an EmployeeProfile or they bounce to dashboard.
  const needsPayslip = [
    "DEPARTMENT_LEADER",
    "FIELD_INSPECTOR",
    "ACCOUNTANT",
    "HR_MANAGER",
    "FINANCE_MANAGER",
    "OPERATIONS_MANAGER",
    "EXTERNAL_USER",
    "COLLABORATING_ENGINEER",
    "SUPER_ADMIN",
  ].includes(role);
  if (needsPayslip) {
    const general = await prisma.department.findUnique({
      where: { slug: "general" },
    });
    await prisma.employeeProfile.upsert({
      where: { userId: user.id },
      update: { isPayrollActive: true },
      create: {
        userId: user.id,
        employeeNumber: `GUIDE-${role.slice(0, 8)}`,
        isPayrollActive: true,
        departmentId: general?.id ?? null,
        hireDate: new Date("2024-01-01"),
      },
    });
  }

  return { user, mobile };
}

async function cleanupGuideUser(role: Role) {
  const mobile = GUIDE_MOBILES[role];
  if (!mobile) return;
  const user = await prisma.user.findUnique({ where: { mobile } });
  if (!user) return;

  await prisma.departmentOperator.deleteMany({ where: { userId: user.id } });
  await prisma.projectAssignment.deleteMany({ where: { userId: user.id } });
  await prisma.employeeProfile.deleteMany({ where: { userId: user.id } });

  await prisma.user.update({
    where: { id: user.id },
    data: {
      isActive: false,
      passwordLoginEnabled: false,
      passwordHash: null,
      passwordUpdatedAt: null,
      passwordFailedCount: 0,
      passwordLockedUntil: null,
      name: `[disabled guide] ${ROLE_FOLDER[role]}`,
    },
  });
}

async function snapshotFlags(): Promise<
  Array<Pick<SiteFeatureFlag, "key" | "enabled">>
> {
  return prisma.siteFeatureFlag.findMany({
    select: { key: true, enabled: true },
  });
}

async function enableFeatures(keys: string[]) {
  for (const key of keys) {
    await prisma.siteFeatureFlag.upsert({
      where: { key },
      create: { key, enabled: true, updatedAt: new Date() },
      update: { enabled: true, updatedAt: new Date() },
    });
  }
}

async function restoreFlags(
  snapshot: Array<Pick<SiteFeatureFlag, "key" | "enabled">>,
) {
  for (const row of snapshot) {
    await prisma.siteFeatureFlag.update({
      where: { key: row.key },
      data: { enabled: row.enabled, updatedAt: new Date() },
    });
  }
}

async function login(page: Page, mobile: string) {
  await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
  if (!page.url().includes("/login")) {
    await page.context().clearCookies();
    await page.goto(`${BASE}/login`, { waitUntil: "domcontentloaded" });
  }

  await page.locator("#mobile").waitFor({ state: "visible", timeout: 15000 });
  await page.locator("#mobile").fill(mobile);
  await page.getByRole("button", { name: "ادامه" }).click();
  await page.getByRole("button", { name: "ورود با رمز" }).waitFor({
    state: "visible",
    timeout: 10000,
  });
  const pwdBtn = page.getByRole("button", { name: "ورود با رمز" });
  if (await pwdBtn.isDisabled()) {
    throw new Error(`Password login disabled for ${mobile}`);
  }
  await pwdBtn.click();
  await page.locator("#password").waitFor({ state: "visible", timeout: 10000 });
  await page.locator("#password").fill(GUIDE_PASSWORD);

  const [response] = await Promise.all([
    page.waitForResponse(
      (r) =>
        r.url().includes("/api/auth/password") && r.request().method() === "POST",
      { timeout: 20000 },
    ),
    page.locator('form').filter({ has: page.locator("#password") }).locator('button[type="submit"]').click(),
  ]);

  const body = (await response.json().catch(() => null)) as {
    ok?: boolean;
    error?: string;
  } | null;
  if (!response.ok() || !body?.ok) {
    const debugDir = path.join(OUT_ROOT, "_debug");
    fs.mkdirSync(debugDir, { recursive: true });
    await page.screenshot({
      path: path.join(debugDir, `login-fail-${mobile}.png`),
      fullPage: true,
    });
    throw new Error(
      `Password login failed: status=${response.status()} body=${JSON.stringify(body)}`,
    );
  }

  await page.waitForURL(/\/(dashboard|tickets|profile)/, { timeout: 20000 });
}

async function shot(page: Page, folder: string, name: string, waitMs = 500) {
  const dir = path.join(OUT_ROOT, folder);
  fs.mkdirSync(dir, { recursive: true });
  await page.waitForTimeout(waitMs);
  const file = path.join(dir, `${name}.png`);
  await page.screenshot({ path: file, fullPage: false });
  console.log("SHOT", file);
  return file;
}

async function gotoShot(
  page: Page,
  folder: string,
  route: string,
  name: string,
) {
  await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded" });
  // Wait for main shell; avoid networkidle (unread-count polling never settles).
  await page.locator("main, [data-app-shell], body").first().waitFor({
    state: "visible",
    timeout: 15000,
  });
  await page.waitForTimeout(1200);
  await shot(page, folder, name, 200);
}

const ROLE_SHOTS: Partial<
  Record<Role, Array<{ route: string; name: string }>>
> = {
  EXTERNAL_USER: [
    { route: "/dashboard", name: "01-dashboard" },
    { route: "/tickets", name: "02-tickets" },
    { route: "/tickets/new", name: "03-ticket-new" },
    { route: "/cooperate", name: "04-cooperate" },
    { route: "/notifications", name: "05-notifications" },
    { route: "/profile", name: "06-profile" },
  ],
  COLLABORATING_ENGINEER: [
    { route: "/dashboard", name: "01-dashboard" },
    { route: "/tickets", name: "02-tickets" },
    { route: "/cooperate", name: "03-cooperate" },
    { route: "/messenger", name: "04-messenger" },
    { route: "/notifications", name: "05-notifications" },
    { route: "/profile", name: "06-profile" },
  ],
  DEPARTMENT_LEADER: [
    { route: "/dashboard", name: "01-dashboard" },
    { route: "/tickets", name: "02-tickets" },
    { route: "/admin/messenger", name: "03-messenger-admin" },
    { route: "/messenger", name: "04-messenger" },
    { route: "/payroll", name: "05-payroll-self" },
    { route: "/notifications", name: "06-notifications" },
  ],
  FIELD_INSPECTOR: [
    { route: "/dashboard", name: "01-dashboard" },
    { route: "/admin/site-visits", name: "02-site-visits" },
    { route: "/admin/operations/calendar", name: "03-calendar" },
    { route: "/admin/operations/reports", name: "04-reports" },
    { route: "/payroll", name: "05-payroll-self" },
    { route: "/messenger", name: "06-messenger" },
  ],
  CRM_SUPPORT_AGENT: [
    { route: "/dashboard", name: "01-dashboard" },
    { route: "/tickets", name: "02-tickets" },
    { route: "/admin/recruitment", name: "03-recruitment" },
    { route: "/messenger", name: "04-messenger" },
    { route: "/notifications", name: "05-notifications" },
  ],
  ACCOUNTANT: [
    { route: "/dashboard", name: "01-dashboard" },
    { route: "/admin/financial", name: "02-financial" },
    { route: "/admin/financial/forecast", name: "03-forecast" },
    { route: "/admin/financial/new", name: "04-financial-new" },
    { route: "/admin/payroll", name: "05-payroll-admin" },
    { route: "/payroll", name: "06-payroll-self" },
  ],
  HR_MANAGER: [
    { route: "/dashboard", name: "01-dashboard" },
    { route: "/admin/organizations", name: "02-organizations" },
    { route: "/admin/organizations/companies", name: "03-companies" },
    { route: "/admin/organizations/departments", name: "04-departments" },
    { route: "/admin/payroll", name: "05-payroll-admin" },
    { route: "/messenger", name: "06-messenger" },
  ],
  FINANCE_MANAGER: [
    { route: "/dashboard", name: "01-dashboard" },
    { route: "/admin/financial", name: "02-financial" },
    { route: "/admin/financial/forecast", name: "03-forecast" },
    { route: "/admin/payroll", name: "04-payroll-admin" },
    { route: "/payroll", name: "05-payroll-self" },
    { route: "/messenger", name: "06-messenger" },
  ],
  OPERATIONS_MANAGER: [
    { route: "/dashboard", name: "01-dashboard" },
    { route: "/admin/missions", name: "02-missions" },
    { route: "/admin/site-visits", name: "03-site-visits" },
    { route: "/admin/operations/calendar", name: "04-calendar" },
    { route: "/admin/operations/reports", name: "05-reports" },
    { route: "/admin/messenger", name: "06-messenger-admin" },
  ],
  MANAGING_DIRECTOR: [
    { route: "/dashboard", name: "01-dashboard" },
    { route: "/tickets", name: "02-tickets" },
    { route: "/admin/users", name: "03-users" },
    { route: "/admin/users/roles", name: "04-roles" },
    { route: "/admin/organizations", name: "05-organizations" },
    { route: "/admin/recruitment", name: "06-recruitment" },
    { route: "/admin/website/forms", name: "07-forms" },
    { route: "/admin/notifications/templates", name: "08-notif-templates" },
    { route: "/messenger", name: "09-messenger" },
  ],
  SUPER_ADMIN: [
    { route: "/dashboard", name: "01-dashboard" },
    { route: "/admin/site-features", name: "02-site-features" },
    { route: "/admin/users", name: "03-users" },
    { route: "/admin/users/roles", name: "04-roles" },
    { route: "/admin/financial", name: "05-financial" },
    { route: "/admin/payroll", name: "06-payroll" },
    { route: "/admin/missions", name: "07-missions" },
    { route: "/admin/website", name: "08-website" },
    { route: "/admin/analytics", name: "09-analytics" },
    { route: "/admin/audit", name: "10-audit" },
  ],
};

async function captureRole(role: Role) {
  const folder = ROLE_FOLDER[role];
  const shots = ROLE_SHOTS[role] ?? [];
  const features = FEATURES_NEEDED[role] ?? [];

  console.log(`\n=== CAPTURE ${role} → ${folder} ===`);
  const flagSnap = await snapshotFlags();
  try {
    await enableFeatures(features);
    const { mobile } = await ensureGuideUser(role);

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      locale: "fa-IR",
    });
    const page = await context.newPage();
    try {
      await login(page, mobile);
      for (const s of shots) {
        try {
          await gotoShot(page, folder, s.route, s.name);
        } catch (e) {
          console.error(`SHOT_FAIL ${role} ${s.route}`, e);
        }
      }
    } finally {
      await browser.close();
    }
  } finally {
    await cleanupGuideUser(role);
    await restoreFlags(flagSnap);
    console.log(`=== CLEANED ${role} ===`);
  }
}

async function main() {
  const raw = argRole();
  if (!raw) {
    console.error("Usage: --role EXTERNAL_USER | ALL_SMALL | ALL_MEDIUM | ALL_LARGE | ALL");
    process.exit(1);
  }

  const small: Role[] = [
    "EXTERNAL_USER",
    "COLLABORATING_ENGINEER",
    "DEPARTMENT_LEADER",
    "FIELD_INSPECTOR",
  ];
  const medium: Role[] = [
    "CRM_SUPPORT_AGENT",
    "ACCOUNTANT",
    "HR_MANAGER",
    "FINANCE_MANAGER",
    "OPERATIONS_MANAGER",
  ];
  const large: Role[] = ["MANAGING_DIRECTOR", "SUPER_ADMIN"];

  let roles: Role[] = [];
  if (raw === "ALL_SMALL") roles = small;
  else if (raw === "ALL_MEDIUM") roles = medium;
  else if (raw === "ALL_LARGE") roles = large;
  else if (raw === "ALL") roles = [...small, ...medium, ...large];
  else roles = [raw as Role];

  for (const role of roles) {
    await captureRole(role);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
