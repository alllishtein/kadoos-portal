/**
 * Tasks M7 — recurrence math + checklist spawn + snooze smoke.
 * Run: npx tsx scripts/verify-tasks-m7.ts
 */
import { PrismaClient } from "@prisma/client";

import { completeTask } from "../lib/services/tasks/complete";
import { createTask } from "../lib/services/tasks/create";
import { TasksServiceError } from "../lib/services/tasks/errors";
import {
  addUtcMonths,
  addUtcWeekdays,
  nextOccurrenceDates,
  shiftByRecurrence,
} from "../lib/services/tasks/recurrence";
import {
  resolveSnoozeReminderAt,
  snoozeTask,
} from "../lib/services/tasks/snooze";
import { toggleTaskChecklistItem } from "../lib/services/tasks/checklist";

function assert(cond: unknown, message: string): asserts cond {
  if (!cond) throw new Error(message);
}

function unitMath() {
  const thu = new Date("2026-08-20T12:00:00.000Z"); // Thursday
  const nextWeekday = addUtcWeekdays(thu, 1);
  assert(
    nextWeekday.toISOString() === "2026-08-22T12:00:00.000Z",
    `weekday Thu→Sat expected, got ${nextWeekday.toISOString()}`,
  );

  const fri = new Date("2026-08-21T12:00:00.000Z");
  assert(
    addUtcWeekdays(fri, 1).toISOString() === "2026-08-22T12:00:00.000Z",
    "weekday Fri→Sat",
  );

  const weekly = shiftByRecurrence(thu, "WEEKLY");
  assert(
    weekly.toISOString() === "2026-08-27T12:00:00.000Z",
    `weekly offset ${weekly.toISOString()}`,
  );

  const jan31 = new Date("2026-01-31T15:00:00.000Z");
  assert(
    addUtcMonths(jan31, 1).toISOString() === "2026-02-28T15:00:00.000Z",
    "month clamp Jan31→Feb28",
  );

  const next = nextOccurrenceDates(
    {
      dueAt: new Date("2026-08-09T12:30:00.000Z"),
      reminderAt: new Date("2026-08-09T10:00:00.000Z"),
    },
    "WEEKLY",
  );
  assert(
    next.dueAt?.toISOString() === "2026-08-16T12:30:00.000Z",
    "weekly due",
  );
  assert(
    next.reminderAt?.toISOString() === "2026-08-16T10:00:00.000Z",
    "weekly reminder gap",
  );

  const now = new Date("2026-08-22T08:00:00.000Z");
  assert(
    resolveSnoozeReminderAt({ preset: "HOUR" }, now).toISOString() ===
      "2026-08-22T09:00:00.000Z",
    "snooze +1h",
  );
  assert(
    resolveSnoozeReminderAt({ preset: "TOMORROW" }, now).toISOString() ===
      "2026-08-23T08:00:00.000Z",
    "snooze tomorrow",
  );

  console.log("UNIT math OK");
}

async function dbSmoke() {
  const prisma = new PrismaClient();
  const stamp = Date.now();
  const user = await prisma.user.create({
    data: {
      mobile: `09${String(stamp).slice(-9)}`,
      name: "Tasks M7 Smoke",
      role: "EXTERNAL_USER",
    },
  });
  const actor = { id: user.id, role: user.role, appRoleId: null as string | null };
  const other = await prisma.user.create({
    data: {
      mobile: `09${String(stamp + 1).slice(-9)}`,
      name: "Tasks M7 Other",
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
      title: "M7 weekly + checklist",
      recurrence: "WEEKLY",
      dueAt: new Date("2026-08-09T12:00:00.000Z"),
      reminderAt: new Date("2026-08-09T09:00:00.000Z"),
      checklistItems: [
        { title: "Item A", isDone: true },
        { title: "Item B", isDone: false },
      ],
    });
    assert(parent.checklistItems.length === 2, "create checklist count");
    assert(parent.checklistItems[0]?.isDone === true, "item A done");

    await completeTask(actor, parent.id);
    const child = await prisma.task.findFirst({
      where: { parentTaskId: parent.id },
      include: { checklistItems: { orderBy: { sortOrder: "asc" } } },
    });
    assert(child, "weekly child missing");
    assert(child.recurrence === "WEEKLY", "child recurrence");
    assert(
      child.dueAt?.toISOString() === "2026-08-16T12:00:00.000Z",
      `child due ${child.dueAt?.toISOString()}`,
    );
    assert(child.checklistItems.length === 2, "checklist copied");
    assert(
      child.checklistItems.every((item) => item.isDone === false),
      "spawned checklist must be unchecked",
    );
    console.log("WEEKLY spawn + checklist copy OK");

    const weekday = await createTask(actor, {
      title: "weekday",
      recurrence: "WEEKDAYS",
      dueAt: new Date("2026-08-20T12:00:00.000Z"),
    });
    await completeTask(actor, weekday.id);
    const weekdayChild = await prisma.task.findFirst({
      where: { parentTaskId: weekday.id },
    });
    assert(
      weekdayChild?.dueAt?.toISOString() === "2026-08-22T12:00:00.000Z",
      `weekday child ${weekdayChild?.dueAt?.toISOString()}`,
    );
    console.log("WEEKDAYS spawn OK");

    const monthly = await createTask(actor, {
      title: "monthly",
      recurrence: "MONTHLY",
      dueAt: new Date("2026-01-31T15:00:00.000Z"),
    });
    await completeTask(actor, monthly.id);
    const monthlyChild = await prisma.task.findFirst({
      where: { parentTaskId: monthly.id },
    });
    assert(
      monthlyChild?.dueAt?.toISOString() === "2026-02-28T15:00:00.000Z",
      `monthly child ${monthlyChild?.dueAt?.toISOString()}`,
    );
    console.log("MONTHLY spawn OK");

    const snoozed = await snoozeTask(actor, child.id, {
      preset: "HOUR",
      now: new Date("2026-08-22T08:00:00.000Z"),
    });
    assert(snoozed.reminderSentAt === null, "snooze clears sent");
    assert(
      snoozed.reminderAt?.toISOString() === "2026-08-22T09:00:00.000Z",
      `snooze hour ${snoozed.reminderAt?.toISOString()}`,
    );
    console.log("SNOOZE hour OK");

    const toggled = await toggleTaskChecklistItem(
      actor,
      child.id,
      child.checklistItems[0]!.id,
      true,
    );
    assert(toggled.checklistItems[0]?.isDone === true, "toggle own item");

    let leaked = false;
    try {
      await toggleTaskChecklistItem(
        otherActor,
        child.id,
        child.checklistItems[0]!.id,
        false,
      );
    } catch (error) {
      leaked =
        error instanceof TasksServiceError && error.code === "NOT_FOUND";
    }
    assert(leaked, "other user must NOT_FOUND on checklist");
    console.log("owner-only checklist OK");
  } finally {
    await prisma.task.deleteMany({
      where: { userId: { in: [user.id, other.id] } },
    });
    await prisma.user.deleteMany({ where: { id: { in: [user.id, other.id] } } });
    await prisma.$disconnect();
  }
}

async function main() {
  unitMath();
  await dbSmoke();
  console.log("TASKS M7 SMOKE PASSED");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
