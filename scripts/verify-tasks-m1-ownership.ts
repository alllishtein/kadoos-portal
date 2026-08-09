/**
 * Tasks M1 ownership smoke — proves list/get cannot return another user's task.
 * Run: npx tsx scripts/verify-tasks-m1-ownership.ts
 */
import { PrismaClient } from "@prisma/client";

import { LEGACY_ROLE_PERMISSIONS } from "../lib/auth/permissions/legacy-map";
import { ALL_PERMISSION_KEYS } from "../lib/auth/permissions/catalog";
import { Role } from "@prisma/client";
import { listMyTasks, getMyTask } from "../lib/services/tasks/queries";
import { TasksServiceError } from "../lib/services/tasks/errors";

const prisma = new PrismaClient();

async function main() {
  console.log("--- tasks.self on every Role ---");
  for (const role of Object.values(Role)) {
    const has =
      role === "SUPER_ADMIN"
        ? ALL_PERMISSION_KEYS.includes("tasks.self")
        : LEGACY_ROLE_PERMISSIONS[role].includes("tasks.self");
    if (!has) throw new Error(`Missing tasks.self for ${role}`);
    console.log(role, "OK");
  }

  const stamp = Date.now();
  const userA = await prisma.user.create({
    data: {
      mobile: `09${String(stamp).slice(-9)}`,
      name: "Tasks M1 A",
      role: "EXTERNAL_USER",
    },
  });
  const userB = await prisma.user.create({
    data: {
      mobile: `09${String(stamp + 1).slice(-9)}`,
      name: "Tasks M1 B",
      role: "SUPER_ADMIN",
    },
  });

  const taskA = await prisma.task.create({
    data: { userId: userA.id, title: "A only" },
  });
  const taskB = await prisma.task.create({
    data: { userId: userB.id, title: "B only" },
  });

  const actorA = { id: userA.id, role: userA.role, appRoleId: null };
  const actorB = { id: userB.id, role: userB.role, appRoleId: null };

  const listA = await listMyTasks(actorA, {});
  if (listA.items.some((t) => t.userId !== userA.id)) {
    throw new Error("listMyTasks leaked non-owner task for A");
  }
  if (listA.items.some((t) => t.id === taskB.id)) {
    throw new Error("listMyTasks returned B's task to A");
  }

  const listB = await listMyTasks(actorB, {});
  if (listB.items.some((t) => t.id === taskA.id)) {
    throw new Error("listMyTasks returned A's task to SUPER_ADMIN B");
  }

  try {
    await getMyTask(actorA, taskB.id);
    throw new Error("getMyTask should NOT_FOUND for other user's task");
  } catch (e) {
    if (!(e instanceof TasksServiceError) || e.code !== "NOT_FOUND") {
      throw e;
    }
    console.log("getMyTask(A, taskB) → NOT_FOUND (expected)");
  }

  try {
    await getMyTask(actorB, taskA.id);
    throw new Error("SUPER_ADMIN getMyTask must still NOT_FOUND for other user");
  } catch (e) {
    if (!(e instanceof TasksServiceError) || e.code !== "NOT_FOUND") {
      throw e;
    }
    console.log("getMyTask(SUPER_ADMIN B, taskA) → NOT_FOUND (expected)");
  }

  const own = await getMyTask(actorA, taskA.id);
  if (own.id !== taskA.id || own.userId !== userA.id) {
    throw new Error("getMyTask failed for owner");
  }
  console.log("getMyTask(A, taskA) → OK");

  await prisma.task.deleteMany({
    where: { id: { in: [taskA.id, taskB.id] } },
  });
  await prisma.user.deleteMany({
    where: { id: { in: [userA.id, userB.id] } },
  });

  console.log("OWNERSHIP SMOKE PASSED");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
