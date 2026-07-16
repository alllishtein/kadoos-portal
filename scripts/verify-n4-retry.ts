/** Supplemental N4 retry-path verification. */
import "dotenv/config";

import { Role } from "@prisma/client";

import { prisma } from "../lib/db/prisma";
import { resetEmailProviderCache } from "../lib/providers/email";
import { resetSmsProviderCache } from "../lib/providers/sms";
import { emitNotification } from "../lib/services/notifications/emit";
import { processDispatchBatch } from "../lib/services/notifications/dispatch/process";

async function main() {
  const admin = await prisma.user.findFirst({
    where: { role: Role.SUPER_ADMIN },
    select: { id: true, email: true },
  });
  if (!admin) throw new Error("no admin");

  const testEmail = admin.email ?? "n4-verify@kadoos.local";
  if (!admin.email) {
    await prisma.user.update({
      where: { id: admin.id },
      data: { email: testEmail },
    });
  }

  await emitNotification({
    recipientUserIds: [admin.id],
    eventKey: "SYSTEM_TEST",
    vars: { message: "retry-transient" },
    channels: ["EMAIL"],
  });
  const transientId = (
    await prisma.notificationDelivery.findFirst({
      where: { status: "PENDING", channel: "EMAIL" },
      orderBy: { createdAt: "desc" },
    })
  )?.id;

  if (transientId) {
    process.env.SMTP_HOST = "127.0.0.1";
    process.env.SMTP_PORT = "19999";
    process.env.SMTP_USER = "t";
    process.env.SMTP_PASS = "t";
    resetEmailProviderCache();
    await processDispatchBatch({ batchSize: 1, channel: "EMAIL" });
  }

  const transientRow = transientId
    ? await prisma.notificationDelivery.findUnique({ where: { id: transientId } })
    : null;

  await emitNotification({
    recipientUserIds: [admin.id],
    eventKey: "SYSTEM_TEST",
    vars: { message: "retry-permanent" },
    channels: ["EMAIL"],
  });
  const permanentId = (
    await prisma.notificationDelivery.findFirst({
      where: { status: "PENDING", channel: "EMAIL" },
      orderBy: { createdAt: "desc" },
    })
  )?.id;

  if (permanentId) {
    await prisma.user.update({ where: { id: admin.id }, data: { email: null } });
    delete process.env.SMTP_HOST;
    resetEmailProviderCache();
    resetSmsProviderCache();
    await processDispatchBatch({ batchSize: 5, channel: "EMAIL" });
    await prisma.user.update({
      where: { id: admin.id },
      data: { email: testEmail },
    });
  }

  const permanentRow = permanentId
    ? await prisma.notificationDelivery.findUnique({ where: { id: permanentId } })
    : null;

  console.log(
    JSON.stringify(
      {
        transient: transientRow
          ? {
              id: transientRow.id,
              status: transientRow.status,
              attemptCount: transientRow.attemptCount,
              nextAttemptAt: transientRow.nextAttemptAt,
              lastError: transientRow.lastError,
              destination: transientRow.destination,
            }
          : null,
        permanent: permanentRow
          ? {
              id: permanentRow.id,
              status: permanentRow.status,
              attemptCount: permanentRow.attemptCount,
              nextAttemptAt: permanentRow.nextAttemptAt,
              lastError: permanentRow.lastError,
              destination: permanentRow.destination,
            }
          : null,
      },
      null,
      2,
    ),
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
