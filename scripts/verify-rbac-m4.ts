/**
 * Automated verification for RBAC M4 (tickets visibility + create gates).
 * Run: npx tsx scripts/verify-rbac-m4.ts
 */
import "dotenv/config";

import { PrismaClient } from "@prisma/client";

import { seedSystemAppRoles } from "../lib/auth/permissions/seed-system-roles";
import {
  canCreateTicket,
  canMutateTicketStatus,
  canReassignTicket,
  ticketWhereForRole,
} from "../lib/services/crm/visibility";

const prisma = new PrismaClient();
const ROLE_CODE = "custom.verify_ticket_support";
const USER_MOBILE = "09129999003";

type Check = { name: string; ok: boolean; detail?: string };

async function main() {
  const checks: Check[] = [];
  const fail = (name: string, detail?: string) =>
    checks.push({ name, ok: false, detail });
  const pass = (name: string, detail?: string) =>
    checks.push({ name, ok: true, detail });

  await seedSystemAppRoles(prisma);

  const permissionKeys = [
    "tickets.read_dept",
    "tickets.create",
    "tickets.manage_status",
    "tickets.reassign",
    "notifications.self",
  ];

  const appRole = await prisma.appRole.upsert({
    where: { code: ROLE_CODE },
    update: {
      nameFa: "پشتیبان تیکت (verify M4)",
      isActive: true,
      compatibilityRole: "EXTERNAL_USER",
    },
    create: {
      code: ROLE_CODE,
      nameFa: "پشتیبان تیکت (verify M4)",
      description: "Automated M4 verification",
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
  pass("custom ticket role upsert");

  const user = await prisma.user.upsert({
    where: { mobile: USER_MOBILE },
    update: {
      isActive: true,
      role: "EXTERNAL_USER",
      appRoleId: appRole.id,
    },
    create: {
      mobile: USER_MOBILE,
      name: "Verify Ticket Support",
      isActive: true,
      role: "EXTERNAL_USER",
      appRoleId: appRole.id,
    },
  });

  const actor = {
    id: user.id,
    role: "EXTERNAL_USER" as const,
    appRoleId: appRole.id,
  };

  if (await canCreateTicket(actor)) pass("canCreateTicket");
  else fail("canCreateTicket");

  if (await canMutateTicketStatus(actor)) pass("canMutateTicketStatus");
  else fail("canMutateTicketStatus");

  if (await canReassignTicket(actor)) pass("canReassignTicket");
  else fail("canReassignTicket");

  const where = await ticketWhereForRole(actor);
  const isGeneral =
    where &&
    typeof where === "object" &&
    "department" in where &&
    (where as { department?: { slug?: string } }).department?.slug === "general";
  if (isGeneral) pass("ticketWhereForRole general dept (read_dept, no membership)");
  else fail("ticketWhereForRole general dept", JSON.stringify(where));

  // Own-only pack
  const ownRole = await prisma.appRole.upsert({
    where: { code: "custom.verify_ticket_own" },
    update: { isActive: true, compatibilityRole: "EXTERNAL_USER" },
    create: {
      code: "custom.verify_ticket_own",
      nameFa: "تیکت خود (verify)",
      isSystem: false,
      isActive: true,
      compatibilityRole: "EXTERNAL_USER",
    },
  });
  await prisma.appRolePermission.deleteMany({ where: { appRoleId: ownRole.id } });
  await prisma.appRolePermission.createMany({
    data: [
      { appRoleId: ownRole.id, permissionKey: "tickets.read_own" },
      { appRoleId: ownRole.id, permissionKey: "tickets.create" },
      { appRoleId: ownRole.id, permissionKey: "notifications.self" },
    ],
  });
  const ownActor = {
    id: user.id,
    role: "EXTERNAL_USER" as const,
    appRoleId: ownRole.id,
  };
  const ownWhere = await ticketWhereForRole(ownActor);
  if (
    ownWhere &&
    "createdById" in ownWhere &&
    ownWhere.createdById === user.id
  ) {
    pass("ticketWhereForRole read_own");
  } else fail("ticketWhereForRole read_own", JSON.stringify(ownWhere));

  if (!(await canReassignTicket(ownActor))) pass("read_own cannot reassign");
  else fail("read_own cannot reassign");

  // Plain EXTERNAL without AppRole: create allowed via legacy map
  const plain = {
    id: "plain",
    role: "EXTERNAL_USER" as const,
    appRoleId: null,
  };
  if (await canCreateTicket(plain)) pass("legacy EXTERNAL can create");
  else fail("legacy EXTERNAL can create");
  const plainWhere = await ticketWhereForRole(plain);
  if (
    plainWhere &&
    "createdById" in plainWhere &&
    plainWhere.createdById === "plain"
  ) {
    pass("legacy EXTERNAL read_own scope");
  } else fail("legacy EXTERNAL read_own scope", JSON.stringify(plainWhere));

  await prisma.user.delete({ where: { id: user.id } }).catch(() => undefined);
  await prisma.appRolePermission.deleteMany({
    where: { appRoleId: { in: [appRole.id, ownRole.id] } },
  });
  await prisma.appRole.deleteMany({
    where: { id: { in: [appRole.id, ownRole.id] } },
  });
  pass("cleanup");

  const failed = checks.filter((c) => !c.ok);
  for (const c of checks) {
    console.log(`${c.ok ? "PASS" : "FAIL"}  ${c.name}${c.detail ? ` — ${c.detail}` : ""}`);
  }
  console.log(`\n${checks.length - failed.length}/${checks.length} PASS`);
  if (failed.length) process.exit(1);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
