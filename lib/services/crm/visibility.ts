import type { Prisma, Role, Ticket } from "@prisma/client";

import { DEPARTMENT_SLUGS } from "@/lib/constants/departments";
import { prisma } from "@/lib/db/prisma";
import { findUserDepartmentIds } from "@/lib/services/tickets/repository";

export type Actor = {
  id: string;
  role: Role;
};

/**
 * List filter for tickets by role.
 * CRM_SUPPORT_AGENT: general department only.
 */
export async function ticketWhereForRole(
  actor: Actor,
): Promise<Prisma.TicketWhereInput> {
  switch (actor.role) {
    case "SUPER_ADMIN":
      return {};
    case "CRM_SUPPORT_AGENT":
      return { department: { slug: DEPARTMENT_SLUGS.GENERAL } };
    case "DEPARTMENT_LEADER": {
      const deptIds = await findUserDepartmentIds(prisma, actor.id);
      if (deptIds.length === 0) {
        return { assignedToId: actor.id };
      }
      return {
        OR: [
          { assignedToId: actor.id },
          { departmentId: { in: deptIds } },
        ],
      };
    }
    case "EXTERNAL_USER":
      return { createdById: actor.id };
    case "ACCOUNTANT":
    case "FIELD_INSPECTOR":
    default:
      // No ticket list access
      return { id: "__none__" };
  }
}

/**
 * Get-by-id: CRM_SUPPORT_AGENT may open any ticket; others follow list scope.
 */
export async function canViewTicket(
  actor: Actor,
  ticket: Pick<Ticket, "id" | "createdById" | "assignedToId" | "departmentId"> & {
    department?: { slug: string } | null;
  },
): Promise<boolean> {
  switch (actor.role) {
    case "SUPER_ADMIN":
      return true;
    case "CRM_SUPPORT_AGENT":
      return true;
    case "DEPARTMENT_LEADER": {
      if (ticket.assignedToId === actor.id) return true;
      const deptIds = await findUserDepartmentIds(prisma, actor.id);
      return deptIds.includes(ticket.departmentId);
    }
    case "EXTERNAL_USER":
      return ticket.createdById === actor.id;
    case "ACCOUNTANT":
    case "FIELD_INSPECTOR":
    default:
      return false;
  }
}

export function canReassignTicket(actor: Actor): boolean {
  return actor.role === "SUPER_ADMIN" || actor.role === "CRM_SUPPORT_AGENT";
}

export function canMutateTicketStatus(actor: Actor): boolean {
  return (
    actor.role === "SUPER_ADMIN" ||
    actor.role === "CRM_SUPPORT_AGENT" ||
    actor.role === "DEPARTMENT_LEADER"
  );
}

export function canCreateTicket(actor: Actor): boolean {
  return (
    actor.role === "SUPER_ADMIN" ||
    actor.role === "CRM_SUPPORT_AGENT" ||
    actor.role === "DEPARTMENT_LEADER" ||
    actor.role === "EXTERNAL_USER"
  );
}
