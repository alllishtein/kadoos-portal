/**
 * Tasks M8 — due-chip math + complete-undo smoke.
 * Run: npx tsx scripts/verify-tasks-m8.ts
 */
import { PrismaClient } from "@prisma/client";

import { completeTask } from "../lib/services/tasks/complete";
import { createTask } from "../lib/services/tasks/create";
import { TasksServiceError } from "../lib/services/tasks/errors";
import { reopenTask } from "../lib/services/tasks/reopen";
import { taskDueKind } from "../lib/utils/task-due-chip";

function assert(cond: unknown, message: string): asserts cond {
  if (!cond) throw new Error(message);
}

function unitChips() {
  const saturday = new Date(2026, 7, 22, 15, 0, 0); // Sat local
  assert(saturday.getDay() === 6, "fixture must be Saturday");

  assert(
    taskDueKind(new Date(2026, 7, 21, 10, 0, 0), saturday) === "overdue",
    "yesterday is overdue",
  );
  assert(
    taskDueKind(new Date(2026, 7, 22, 18, 30, 0), saturday) === "today",
    "same calendar day is today",
  );
  assert(
    taskDueKind(new Date(2026, 7, 23, 9, 0, 0), saturday) === "tomorrow",
    "next calendar day is tomorrow",
  );
  assert(
    taskDueKind(new Date(2026, 7, 27, 12, 0, 0), saturday) === "week",
    "Thu before Friday week-end is this week",
  );
  assert(
    taskDueKind(new Date(2026, 7, 29, 12, 0, 0), saturday) === "later",
    "after Friday week-end is later",
  );

  const friday = new Date(2026, 7, 21, 12, 0, 0);
  assert(friday.getDay() === 5, "fixture must be Friday");
  assert(
    taskDueKind(new Date(2026, 7, 22, 9, 0, 0), friday) === "tomorrow",
    "Saturday after Friday is tomorrow, not week",
  );

  console.log("UNIT due chips OK");
}

async function dbSmoke() {
  const prisma = new PrismaClient();
  const stamp = Date.now();
  const user = await prisma.user.create({
    data: {
      mobile: `09${String(stamp).slice(-9)}`,
      name: "Tasks M8 Smoke",
      role: "EXTERNAL_USER",
    },
  });
  const actor = { id: user.id, role: user.role, appRoleId: null as string | null };
  const other = await prisma.user.create({
    data: {
      mobile: `09${String(stamp + 1).slice(-9)}`,
      name: "Tasks M8 Other",
      role: "SUPER_ADMIN",
    },
  });
  const otherActor = {
    id: other.id,
    role: other.role,
    appRoleId: null as string | null,
  };

  try {
    const parent = await createTask(actor, {
      title: "M8 weekly undo",
      recurrence: "WEEKLY",
      dueAt: new Date("2026-08-09T12:00:00.000Z"),
    });
    await completeTask(actor, parent.id);
    const child = await prisma.task.findFirst({
      where: { parentTaskId: parent.id, status: "PENDING" },
    });
    assert(child, "spawned child missing");

    const reopened = await reopenTask(actor, parent.id);
    assert(reopened.status === "PENDING", "reopen must be PENDING");
    assert(reopened.completedAt === null, "reopen clears completedAt");

    const leftover = await prisma.task.findFirst({
      where: { parentTaskId: parent.id },
    });
    assert(!leftover, "undo must delete just-spawned child");
    console.log("UNDO complete + drop spawn OK");

    let pendingConflict = false;
    try {
      await reopenTask(actor, parent.id);
    } catch (error) {
      pendingConflict =
        error instanceof TasksServiceError && error.code === "CONFLICT";
    }
    assert(pendingConflict, "PENDING reopen must CONFLICT");

    const stale = await createTask(actor, {
      title: "M8 stale done",
      dueAt: new Date("2026-08-09T12:00:00.000Z"),
    });
    await completeTask(actor, stale.id);
    await prisma.task.update({
      where: { id: stale.id },
      data: { completedAt: new Date(Date.now() - 3 * 60 * 1000) },
    });
    let windowConflict = false;
    try {
      await reopenTask(actor, stale.id);
    } catch (error) {
      windowConflict =
        error instanceof TasksServiceError && error.code === "CONFLICT";
    }
    assert(windowConflict, "expired undo window must CONFLICT");
    console.log("UNDO window + PENDING conflict OK");

    const otherTask = await createTask(otherActor, {
      title: "other done",
    });
    await completeTask(otherActor, otherTask.id);
    let leaked = false;
    try {
      await reopenTask(actor, otherTask.id);
    } catch (error) {
      leaked = error instanceof TasksServiceError && error.code === "NOT_FOUND";
    }
    assert(leaked, "other user must NOT_FOUND on reopen");
    console.log("owner-only reopen OK");
  } finally {
    await prisma.task.deleteMany({
      where: { userId: { in: [user.id, other.id] } },
    });
    await prisma.user.deleteMany({ where: { id: { in: [user.id, other.id] } } });
    await prisma.$disconnect();
  }
}

async function main() {
  unitChips();
  await dbSmoke();
  console.log("TASKS M8 SMOKE PASSED");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
