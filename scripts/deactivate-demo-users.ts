/**
 * Soft-deactivate seed demo staff users (local / production cleanup).
 *
 * Usage:
 *   npx tsx scripts/deactivate-demo-users.ts
 *   npx tsx scripts/deactivate-demo-users.ts --include-demo-named-admin
 *
 * Never deactivates the last active SUPER_ADMIN.
 */
import "dotenv/config";

import { PrismaClient, Role } from "@prisma/client";

import {
  DEMO_SEED_NON_ADMIN_MOBILES,
  DEMO_SEED_STAFF_MOBILES,
} from "../lib/constants/demo-users";

const prisma = new PrismaClient();

async function main() {
  const includeDemoNamedAdmin = process.argv.includes(
    "--include-demo-named-admin",
  );

  const mobiles = new Set<string>([...DEMO_SEED_NON_ADMIN_MOBILES]);
  if (includeDemoNamedAdmin) {
    for (const m of DEMO_SEED_STAFF_MOBILES) mobiles.add(m);
  }

  const candidates = await prisma.user.findMany({
    where: {
      OR: [
        { mobile: { in: [...mobiles] } },
        {
          AND: [
            { name: { contains: "دمو" } },
            { role: { not: Role.SUPER_ADMIN } },
          ],
        },
      ],
    },
    select: {
      id: true,
      mobile: true,
      name: true,
      role: true,
      isActive: true,
    },
  });

  const activeSuperAdmins = await prisma.user.count({
    where: { role: Role.SUPER_ADMIN, isActive: true },
  });

  let deactivated = 0;
  let skipped = 0;

  for (const user of candidates) {
    if (!user.isActive) {
      console.log(`skip (already inactive): ${user.mobile} ${user.name ?? ""}`);
      skipped += 1;
      continue;
    }
    if (
      user.role === Role.SUPER_ADMIN &&
      activeSuperAdmins <= 1
    ) {
      console.log(
        `skip (last SUPER_ADMIN): ${user.mobile} ${user.name ?? ""}`,
      );
      skipped += 1;
      continue;
    }
    if (
      user.role === Role.SUPER_ADMIN &&
      !includeDemoNamedAdmin
    ) {
      console.log(
        `skip (SUPER_ADMIN; pass --include-demo-named-admin to force): ${user.mobile}`,
      );
      skipped += 1;
      continue;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { isActive: false },
    });
    console.log(`deactivated: ${user.mobile} ${user.name ?? ""} (${user.role})`);
    deactivated += 1;
    if (user.role === Role.SUPER_ADMIN) {
      // keep local count accurate if multiple SA demos somehow exist
    }
  }

  console.log(
    `Done. deactivated=${deactivated} skipped=${skipped} candidates=${candidates.length}`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
