import "dotenv/config";

import { syncCompanyContactToCms } from "@/lib/services/website/sync-company-contact";

async function main() {
  const result = await syncCompanyContactToCms();
  console.log("Company contact synced:", result);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    const { prisma } = await import("@/lib/db/prisma");
    await prisma.$disconnect();
  });
