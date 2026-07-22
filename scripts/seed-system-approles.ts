import { PrismaClient } from "@prisma/client";

import { seedSystemAppRoles } from "../lib/auth/permissions/seed-system-roles";

async function main() {
  const prisma = new PrismaClient();
  try {
    await seedSystemAppRoles(prisma);
    const n = await prisma.appRole.count();
    console.log(`seeded system AppRoles; count=${n}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
