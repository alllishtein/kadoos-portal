import "dotenv/config";
import { Role } from "@prisma/client";
import { prisma } from "../lib/db/prisma";
import { emitNotification } from "../lib/services/notifications/emit";
import { processDispatchBatch } from "../lib/services/notifications/dispatch/process";
import { resetEmailProviderCache } from "../lib/providers/email";

async function main() {
  const admin = await prisma.user.findFirst({
    where: { role: Role.SUPER_ADMIN },
    select: { id: true, email: true },
  });
  if (!admin?.email) throw new Error("admin email missing");
  await emitNotification({
    recipientUserIds: [admin.id],
    eventKey: "SYSTEM_TEST",
    vars: { message: "console-email" },
    channels: ["EMAIL"],
  });
  delete process.env.SMTP_HOST;
  resetEmailProviderCache();
  const stats = await processDispatchBatch({ batchSize: 1, channel: "EMAIL" });
  const row = await prisma.notificationDelivery.findFirst({
    where: { channel: "EMAIL", provider: "console" },
    orderBy: { sentAt: "desc" },
    select: { channel: true, provider: true, status: true, destination: true },
  });
  console.log(JSON.stringify({ stats, row }, null, 2));
}

main().finally(() => prisma.$disconnect());
