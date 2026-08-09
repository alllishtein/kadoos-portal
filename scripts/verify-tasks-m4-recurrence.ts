/**
 * Tasks M4 DAILY recurrence smoke.
 * Run: npx tsx scripts/verify-tasks-m4-recurrence.ts
 */
import { PrismaClient } from "@prisma/client";

import { completeTask } from "../lib/services/tasks/complete";
import { TasksServiceError } from "../lib/services/tasks/errors";

const prisma = new PrismaClient();

const DAY_MS = 24 * 60 * 60 * 1000;

function assert(cond: unknown, message: string): asserts cond {
  if (!cond) throw new Error(message);
}

async function main() {
  const stamp = Date.now();
  const user = await prisma.user.create({
    data: {
      mobile: `09${String(stamp).slice(-9)}`,
      name: "Tasks M4 Smoke",
      role: "EXTERNAL_USER",
    },
  });

  const actor = { id: user.id, role: user.role, appRoleId: null as string | null };

  const dueAt = new Date("2026-08-09T12:30:00.000Z");
  const reminderAt = new Date("2026-08-09T10:00:00.000Z"); // 2.5h before due

  const parent = await prisma.task.create({
    data: {
      userId: user.id,
      title: "M4 daily parent",
      description: "desc",
      priority: "HIGH",
      recurrence: "DAILY",
      dueAt,
      reminderAt,
      status: "PENDING",
    },
  });

  await completeTask(actor, parent.id);

  const children = await prisma.task.findMany({
    where: { parentTaskId: parent.id },
  });
  assert(children.length === 1, `expected 1 child, got ${children.length}`);
  const child = children[0]!;
  assert(child.status === "PENDING", "child must be PENDING");
  assert(child.reminderSentAt === null, "child reminderSentAt must be null");
  assert(child.userId === user.id, "child owner mismatch");
  assert(child.title === parent.title, "title not copied");
  assert(child.priority === "HIGH", "priority not copied");
  assert(child.recurrence === "DAILY", "recurrence not copied");
  assert(
    child.dueAt!.getTime() === dueAt.getTime() + DAY_MS,
    `dueAt offset wrong: ${child.dueAt!.toISOString()}`,
  );
  assert(
    child.reminderAt!.getTime() === reminderAt.getTime() + DAY_MS,
    `reminderAt offset wrong: ${child.reminderAt!.toISOString()}`,
  );
  console.log("parent → child (+1 day) OK");

  await completeTask(actor, child.id);
  const grandchildren = await prisma.task.findMany({
    where: { parentTaskId: child.id },
  });
  assert(
    grandchildren.length === 1,
    `expected 1 grandchild, got ${grandchildren.length}`,
  );
  const grandchild = grandchildren[0]!;
  assert(
    grandchild.dueAt!.getTime() === dueAt.getTime() + 2 * DAY_MS,
    "grandchild dueAt offset wrong",
  );
  console.log("child → grandchild chain OK");

  let conflicted = false;
  try {
    await completeTask(actor, parent.id);
  } catch (e) {
    if (e instanceof TasksServiceError && e.code === "CONFLICT") {
      conflicted = true;
    } else {
      throw e;
    }
  }
  assert(conflicted, "re-complete DONE parent should CONFLICT");

  const childrenAfter = await prisma.task.findMany({
    where: { parentTaskId: parent.id },
  });
  assert(
    childrenAfter.length === 1,
    `idempotency failed: ${childrenAfter.length} children of parent`,
  );
  console.log("idempotent re-complete OK");

  // Undated DAILY still spawns
  const undated = await prisma.task.create({
    data: {
      userId: user.id,
      title: "undated daily",
      recurrence: "DAILY",
      reminderAt: new Date("2026-08-09T08:00:00.000Z"),
      status: "PENDING",
    },
  });
  await completeTask(actor, undated.id);
  const undatedChild = await prisma.task.findFirst({
    where: { parentTaskId: undated.id },
  });
  assert(undatedChild, "undated DAILY should spawn");
  assert(undatedChild.dueAt === null, "undated child dueAt should stay null");
  assert(
    undatedChild.reminderAt!.getTime() ===
      new Date("2026-08-09T08:00:00.000Z").getTime() + DAY_MS,
    "undated reminder offset wrong",
  );
  console.log("undated DAILY spawn OK");

  // Cleanup
  await prisma.task.deleteMany({
    where: { userId: user.id },
  });
  await prisma.user.delete({ where: { id: user.id } });

  console.log("TASKS M4 RECURRENCE SMOKE PASSED");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
