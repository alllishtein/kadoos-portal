/**
 * Team Tasks Stage 1 — ACL + spawn + comment smoke.
 * Run: npx tsx scripts/verify-team-tasks-m1.ts
 */
import { PrismaClient } from "@prisma/client";

import { completeTeamTask } from "../lib/services/team-tasks/complete";
import { createTeamTask } from "../lib/services/team-tasks/create";
import { TeamTasksServiceError } from "../lib/services/team-tasks/errors";
import { addTeamTaskComment } from "../lib/services/team-tasks/comments";
import { cancelTeamTask } from "../lib/services/team-tasks/cancel";
import { getTeamTask } from "../lib/services/team-tasks/queries";
import { updateTeamTask } from "../lib/services/team-tasks/update";
import { pickTeamTaskDepartmentId } from "../lib/services/team-tasks/permissions";

function assert(cond: unknown, message: string): asserts cond {
  if (!cond) throw new Error(message);
}

function unitPick() {
  assert(
    pickTeamTaskDepartmentId(["b", "a"], ["a"]) === "a",
    "prefer managed overlap",
  );
  assert(
    pickTeamTaskDepartmentId(["only"], []) === "only",
    "single candidate",
  );
  console.log("UNIT department pick OK");
}

async function dbSmoke() {
  const prisma = new PrismaClient();
  const stamp = Date.now();
  const mobile = (n: number) => `09${String(stamp + n).slice(-9)}`;

  const ceo = await prisma.user.create({
    data: { mobile: mobile(0), name: "TT CEO", role: "MANAGING_DIRECTOR" },
  });
  const manager = await prisma.user.create({
    data: { mobile: mobile(1), name: "TT Mgr", role: "DEPARTMENT_LEADER" },
  });
  const staff = await prisma.user.create({
    data: { mobile: mobile(2), name: "TT Staff", role: "FIELD_INSPECTOR" },
  });
  const outsider = await prisma.user.create({
    data: { mobile: mobile(3), name: "TT Out", role: "ACCOUNTANT" },
  });
  const external = await prisma.user.create({
    data: { mobile: mobile(4), name: "TT Ext", role: "EXTERNAL_USER" },
  });

  const dept = await prisma.department.create({
    data: {
      slug: `tt-${stamp}`,
      nameFa: "دپارتمان تست تیم",
      managerId: manager.id,
    },
  });
  await prisma.departmentOperator.create({
    data: { departmentId: dept.id, userId: staff.id },
  });

  const ceoActor = { id: ceo.id, role: ceo.role, appRoleId: null };
  const mgrActor = { id: manager.id, role: manager.role, appRoleId: null };
  const staffActor = { id: staff.id, role: staff.role, appRoleId: null };
  const outActor = { id: outsider.id, role: outsider.role, appRoleId: null };
  const extActor = { id: external.id, role: external.role, appRoleId: null };

  try {
    let extBlocked = false;
    try {
      await getTeamTask(extActor, "missing");
    } catch (error) {
      extBlocked =
        error instanceof TeamTasksServiceError && error.code === "FORBIDDEN";
    }
    assert(extBlocked, "EXTERNAL_USER must not read team tasks");

    const assigned = await createTeamTask(ceoActor, {
      title: "CEO assign in dept",
      assigneeId: staff.id,
      recurrence: "WEEKLY",
      dueAt: new Date("2026-08-09T12:00:00.000Z"),
      checklistItems: [{ title: "A", isDone: true }],
    });
    assert(assigned.departmentId === dept.id, "CEO assign stamps staff dept");
    assert(assigned.createdById === ceo.id, "createdBy is CEO");

    const edited = await updateTeamTask(mgrActor, assigned.id, {
      title: "Mgr edited CEO task",
    });
    assert(edited.title === "Mgr edited CEO task", "dept manager edits CEO task");

    let mgrOutside = false;
    try {
      await createTeamTask(mgrActor, {
        title: "outside",
        assigneeId: outsider.id,
      });
    } catch (error) {
      mgrOutside =
        error instanceof TeamTasksServiceError && error.code === "FORBIDDEN";
    }
    assert(mgrOutside, "dept manager cannot assign outside dept");

    await completeTeamTask(staffActor, assigned.id);
    const child = await prisma.teamTask.findFirst({
      where: { parentTaskId: assigned.id, status: "PENDING" },
    });
    assert(child, "weekly spawn missing");
    assert(child.assigneeId === staff.id, "spawn keeps assignee");
    assert(child.createdById === ceo.id, "spawn keeps createdBy");
    console.log("ASSIGN + dept-manager edit + spawn OK");

    const peerRead = await getTeamTask(outActor, assigned.id);
    assert(peerRead.id === assigned.id, "other staff can read");

    let peerEdit = false;
    try {
      await updateTeamTask(outActor, assigned.id, { title: "nope" });
    } catch (error) {
      peerEdit =
        error instanceof TeamTasksServiceError && error.code === "FORBIDDEN";
    }
    assert(peerEdit, "other staff cannot edit");

    let staffCancel = false;
    try {
      await cancelTeamTask(staffActor, child.id);
    } catch (error) {
      staffCancel =
        error instanceof TeamTasksServiceError && error.code === "FORBIDDEN";
    }
    assert(staffCancel, "assignee cannot cancel");

    await addTeamTaskComment(staffActor, assigned.id, "done note");
    const withComment = await getTeamTask(outActor, assigned.id);
    assert(withComment.comments.length === 1, "staff can read comments");
    console.log("READ/ACL/comment OK");
  } finally {
    await prisma.teamTask.deleteMany({
      where: {
        OR: [
          { createdById: { in: [ceo.id, manager.id] } },
          { assigneeId: { in: [staff.id, outsider.id] } },
        ],
      },
    });
    await prisma.departmentOperator.deleteMany({
      where: { departmentId: dept.id },
    });
    await prisma.department.delete({ where: { id: dept.id } });
    await prisma.user.deleteMany({
      where: { id: { in: [ceo.id, manager.id, staff.id, outsider.id, external.id] } },
    });
    await prisma.$disconnect();
  }
}

async function main() {
  unitPick();
  await dbSmoke();
  console.log("TEAM TASKS M1 SMOKE PASSED");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
