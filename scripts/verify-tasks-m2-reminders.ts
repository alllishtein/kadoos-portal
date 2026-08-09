/**
 * Tasks M2 reminder smoke — create due task, dispatch twice, assert one notification.
 * Run: npx tsx scripts/verify-tasks-m2-reminders.ts
 */
import { PrismaClient } from "@prisma/client";

import { dispatchDueTaskReminders } from "../lib/services/tasks/reminders";

const prisma = new PrismaClient();

async function main() {
  const stamp = Date.now();
  const user = await prisma.user.create({
    data: {
      mobile: `09${String(stamp).slice(-9)}`,
      name: "Tasks M2 Smoke",
      role: "EXTERNAL_USER",
      email: `tasks-m2-${stamp}@example.com`,
    },
  });

  const past = new Date(Date.now() - 60_000);
  const task = await prisma.task.create({
    data: {
      userId: user.id,
      title: "M2 reminder smoke",
      reminderAt: past,
      status: "PENDING",
    },
  });

  const first = await dispatchDueTaskReminders({ batchSize: 50 });
  console.log("first dispatch", first);

  const afterFirst = await prisma.task.findUniqueOrThrow({
    where: { id: task.id },
    select: { reminderSentAt: true },
  });
  if (!afterFirst.reminderSentAt) {
    throw new Error("reminderSentAt not set after first dispatch");
  }

  const notes = await prisma.notification.findMany({
    where: {
      recipientUserId: user.id,
      eventKey: "TASK_REMINDER",
      entityId: task.id,
    },
  });
  if (notes.length !== 1) {
    throw new Error(`expected 1 notification, got ${notes.length}`);
  }

  const second = await dispatchDueTaskReminders({ batchSize: 50 });
  console.log("second dispatch", second);

  const notes2 = await prisma.notification.findMany({
    where: {
      recipientUserId: user.id,
      eventKey: "TASK_REMINDER",
      entityId: task.id,
    },
  });
  if (notes2.length !== 1) {
    throw new Error(`duplicate after second dispatch: ${notes2.length}`);
  }

  // Cleanup
  await prisma.notificationDelivery.deleteMany({
    where: { notificationId: { in: notes.map((n) => n.id) } },
  });
  await prisma.notification.deleteMany({
    where: { id: { in: notes.map((n) => n.id) } },
  });
  await prisma.task.delete({ where: { id: task.id } });
  await prisma.user.delete({ where: { id: user.id } });

  console.log("TASKS M2 REMINDER SMOKE PASSED");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
