import {
  findActiveOperators,
  updateDepartmentLastAssigned,
  type TicketCreateData,
} from "./repository";
import type { DbClient } from "./events.repository";

export type AutoAssignResult = {
  assignedToId: string | null;
  /** True when cursor was advanced (automatic create-time assign only). */
  advancedCursor: boolean;
};

/**
 * Pick next department operator via round-robin on Department.lastAssignedUserId.
 * Advances cursor only when an assignee is chosen (call only from ticket create).
 */
export async function autoAssignOnCreate(
  db: DbClient,
  departmentId: string,
): Promise<AutoAssignResult> {
  const operators = await findActiveOperators(db, departmentId);
  const operatorIds = operators.map((op) => op.userId);

  if (operatorIds.length === 0) {
    return { assignedToId: null, advancedCursor: false };
  }

  const department = await db.department.findUnique({
    where: { id: departmentId },
    select: { lastAssignedUserId: true },
  });

  const lastId = department?.lastAssignedUserId ?? null;
  let nextId = operatorIds[0]!;

  if (lastId) {
    const idx = operatorIds.indexOf(lastId);
    if (idx >= 0) {
      nextId = operatorIds[(idx + 1) % operatorIds.length]!;
    }
  }

  await updateDepartmentLastAssigned(db, departmentId, nextId);

  return { assignedToId: nextId, advancedCursor: true };
}

/** Manual assignee for create: do not advance round-robin cursor. */
export function manualAssigneeOnCreate(
  assignedToId: string | null | undefined,
): Pick<TicketCreateData, "assignedToId"> {
  return { assignedToId: assignedToId ?? null };
}
