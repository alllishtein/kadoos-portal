/**
 * Stage 3 live verify for portal ops fixes (local DB).
 * Run: npx tsx scripts/live-verify-portal-ops.ts
 */
import {
  hashPassword,
  PasswordCryptoError,
  probeArgon2,
} from "../lib/auth/password";
import { prisma } from "../lib/db/prisma";
import {
  expandVisitDisciplines,
  CONCRETE_VISIT_DISCIPLINES,
} from "../lib/services/operations/site-visits/disciplines";
import { primaryCompanyKind } from "../lib/constants/organizations";

async function main() {
  const probe = await probeArgon2();
  if (!probe) throw new Error("argon2 probe failed");
  console.log("OK argon2 probe");

  const hash = await hashPassword("live-verify-temp-pass-9!");
  if (!hash.startsWith("$argon2")) throw new Error("unexpected hash format");
  console.log("OK hashPassword");

  try {
    // Controlled error path — ensure PasswordCryptoError is constructible
    throw new PasswordCryptoError("test");
  } catch (e) {
    if (!(e instanceof PasswordCryptoError)) throw e;
  }
  console.log("OK PasswordCryptoError");

  const kinds = ["CONSULTANT", "LAB"] as const;
  const company = await prisma.company.create({
    data: {
      name: `OPS-VERIFY-${Date.now()}`,
      kind: primaryCompanyKind([...kinds]),
      kinds: [...kinds],
      sortOrder: 9999,
      isActive: true,
    },
  });
  console.log("OK company multi-kind", company.kinds.join(","));

  const project = await prisma.project.create({
    data: {
      name: `OPS-PROJ-${Date.now()}`,
      code: `TRK-${Date.now()}`,
      caseNumber: "CITY-1",
      referrerName: "معرف تست",
      approvedAreaM2: 120.5,
      executedAreaM2: 110,
      referredAt: new Date(),
      ownerApplicantName: "مالک تست",
      companyId: company.id,
      isActive: true,
    },
  });
  console.log("OK project fields", project.referrerName, String(project.approvedAreaM2));

  const actor = await prisma.user.findFirst({
    where: { isActive: true },
    select: { id: true },
  });
  if (!actor) throw new Error("no user for site visit create");

  const expanded = expandVisitDisciplines(["GENERAL"]);
  if (expanded.length !== CONCRETE_VISIT_DISCIPLINES.length) {
    throw new Error("GENERAL expand failed");
  }

  const visit = await prisma.siteVisit.create({
    data: {
      projectId: project.id,
      discipline: expanded[0]!,
      disciplines: expanded,
      status: "SCHEDULED",
      createdById: actor.id,
    },
  });
  console.log("OK visit disciplines", visit.disciplines.join(","));

  // cleanup
  await prisma.siteVisit.delete({ where: { id: visit.id } });
  await prisma.project.delete({ where: { id: project.id } });
  await prisma.company.delete({ where: { id: company.id } });
  console.log("OK cleanup");
  console.log("PORTAL_OPS_LIVE_VERIFY_OK");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
