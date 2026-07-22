import type { Prisma, Role, Ticket } from "@prisma/client";

import {
  hasAnyPermission,
  hasPermission,
} from "@/lib/auth/permissions/resolve";
import { DEPARTMENT_SLUGS } from "@/lib/constants/departments";
import { isExternalPortalRole } from "@/lib/constants/roles";
import { prisma } from "@/lib/db/prisma";
import { findUserDepartmentIds } from "@/lib/services/tickets/repository";

export type Actor = {
  id: string;
  role: Role;
  /** ADR-037 — when set, permission resolver prefers AppRole matrix. */
  appRoleId?: string | null;
};

/**
 * List filter for tickets by permission set (ADR-037 M4).
 * Falls back to compatibility-role nuances when `read_dept` has no memberships.
 */
export async function ticketWhereForRole(
  actor: Actor,
): Promise<Prisma.TicketWhereInput> {
  if (await hasPermission(actor, "tickets.read_all")) {
    return {};
  }

  if (await hasPermission(actor, "tickets.read_dept")) {
    const deptIds = await findUserDepartmentIds(prisma, actor.id);
    if (deptIds.length > 0) {
      return {
        OR: [
          { assignedToId: actor.id },
          { departmentId: { in: deptIds } },
        ],
      };
    }
    // CRM agents historically see the general inbox; leaders with no
    // memberships only see tickets assigned to them.
    if (actor.role === "DEPARTMENT_LEADER") {
      return { assignedToId: actor.id };
    }
    return { department: { slug: DEPARTMENT_SLUGS.GENERAL } };
  }

  if (await hasPermission(actor, "tickets.read_own")) {
    return { createdById: actor.id };
  }

  return { id: "__none__" };
}

/**
 * Get-by-id: prefer permission matrix; CRM-style `read_dept` may open any
 * ticket in scope (general inbox / dept membership), matching list ACL.
 */
export async function canViewTicket(
  actor: Actor,
  ticket: Pick<Ticket, "id" | "createdById" | "assignedToId" | "departmentId"> & {
    department?: { slug: string } | null;
  },
): Promise<boolean> {
  if (await hasPermission(actor, "tickets.read_all")) {
    return true;
  }

  if (await hasPermission(actor, "tickets.read_dept")) {
    // Historical CRM: list is general-scoped; detail may open any ticket.
    if (actor.role === "CRM_SUPPORT_AGENT") {
      return true;
    }
    if (ticket.assignedToId === actor.id) return true;
    const deptIds = await findUserDepartmentIds(prisma, actor.id);
    if (deptIds.length > 0) {
      return deptIds.includes(ticket.departmentId);
    }
    if (actor.role === "DEPARTMENT_LEADER") {
      return ticket.assignedToId === actor.id;
    }
    return ticket.department?.slug === DEPARTMENT_SLUGS.GENERAL;
  }

  if (await hasPermission(actor, "tickets.read_own")) {
    return ticket.createdById === actor.id;
  }

  return false;
}

export async function canReassignTicket(actor: Actor): Promise<boolean> {
  return hasPermission(actor, "tickets.reassign");
}

export async function canMutateTicketStatus(actor: Actor): Promise<boolean> {
  return hasPermission(actor, "tickets.manage_status");
}

export async function canCreateTicket(actor: Actor): Promise<boolean> {
  return hasPermission(actor, "tickets.create");
}

/** @deprecated Prefer async canCreateTicket(actor). */
export function canCreateTicketSync(actor: Actor): boolean {
  return (
    actor.role === "SUPER_ADMIN" ||
    actor.role === "CRM_SUPPORT_AGENT" ||
    actor.role === "DEPARTMENT_LEADER" ||
    isExternalPortalRole(actor.role)
  );
}

/** Convenience for call sites that need any ticket list capability. */
export async function hasTicketListAccess(actor: Actor): Promise<boolean> {
  return hasAnyPermission(actor, [
    "tickets.read_all",
    "tickets.read_dept",
    "tickets.read_own",
  ]);
}
