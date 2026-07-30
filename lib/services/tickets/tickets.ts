import { TicketSource, type Prisma, type TicketPriority, type TicketStatus } from "@prisma/client";

import { DEPARTMENT_SLUGS } from "@/lib/constants/departments";
import { prisma } from "@/lib/db/prisma";
import { parseDayBound } from "@/lib/utils/parse-day-bound";
import {
  canCreateTicket,
  canMutateTicketStatus,
  canReassignTicket,
  canViewTicket,
  ticketWhereForRole,
  type Actor,
} from "@/lib/services/crm/visibility";
import {
  createTicketSchema,
  reassignTicketSchema,
  updateTicketMetaSchema,
  updateTicketStatusSchema,
  type CreateTicketInput,
  type ReassignTicketInput,
  type UpdateTicketMetaInput,
  type UpdateTicketStatusInput,
} from "@/lib/validations/tickets";

import { autoAssignOnCreate } from "./assignment";
import {
  appendAssignment,
  appendCreated,
  appendDepartmentChanged,
  appendStatusChange,
} from "./events";
import {
  assertStatusTransition,
  extraEventForStatusChange,
  TicketLifecycleError,
} from "./lifecycle";
import { TicketServiceError } from "./errors";
import type { DbClient } from "./events.repository";
import {
  createTicketRecord,
  findDepartmentById,
  findDepartmentBySlug,
  findTicketById,
  findTickets,
  isUserDepartmentOperator,
  updateTicketRecord,
} from "./repository";
import {
  notifyTicketAssigned,
  notifyTicketCreated,
  notifyTicketReassigned,
  notifyTicketStatusChanged,
} from "./notify";

export { TicketServiceError };

async function resolveDepartmentId(
  db: DbClient,
  input: CreateTicketInput,
): Promise<string> {
  if (input.departmentId) {
    const dept = await findDepartmentById(db, input.departmentId);
    if (!dept) {
      throw new TicketServiceError("Department not found", "DEPARTMENT_NOT_FOUND");
    }
    return dept.id;
  }

  const slug = input.departmentSlug ?? DEPARTMENT_SLUGS.GENERAL;
  const dept = await findDepartmentBySlug(db, slug);
  if (!dept) {
    throw new TicketServiceError("Department not found", "DEPARTMENT_NOT_FOUND");
  }
  return dept.id;
}

/** Create ticket + events inside an existing transaction. */
export async function createTicketInTransaction(
  db: DbClient,
  actor: Actor,
  raw: CreateTicketInput,
) {
  if (!(await canCreateTicket(actor))) {
    throw new TicketServiceError("Cannot create tickets", "FORBIDDEN");
  }

  const parsed = createTicketSchema.safeParse(raw);
  if (!parsed.success) {
    throw new TicketServiceError("Invalid ticket input", "VALIDATION");
  }

  const input = parsed.data;
  const departmentId = await resolveDepartmentId(db, input);

  let assignedToId = input.assignedToId ?? null;

  // Manual assignee on create: validate operator, do not advance cursor
  if (assignedToId) {
    const ok = await isUserDepartmentOperator(db, departmentId, assignedToId);
    if (!ok) {
      throw new TicketServiceError(
        "Assignee must be a department operator",
        "INVALID_ASSIGNEE",
      );
    }
  } else {
    const auto = await autoAssignOnCreate(db, departmentId);
    assignedToId = auto.assignedToId;
  }

  const ticket = await createTicketRecord(db, {
    subject: input.subject,
    body: input.body,
    source: input.source ?? TicketSource.MANUAL,
    priority: input.priority,
    dueAt: input.dueAt ? parseDayBound(input.dueAt, true) : null,
    departmentId,
    createdById: actor.id,
    assignedToId,
    companyId: input.companyId ?? null,
    cooperationSubmissionId: input.cooperationSubmissionId ?? null,
  });

  await appendCreated(db, {
    ticketId: ticket.id,
    actorId: actor.id,
    meta: {
      source: ticket.source,
      departmentId: ticket.departmentId,
    },
  });

  if (assignedToId) {
    await appendAssignment(db, {
      ticketId: ticket.id,
      actorId: actor.id,
      assignedToId,
      previousAssignedToId: null,
      isReassign: false,
    });
  }

  return findTicketById(db, ticket.id);
}

export async function createTicket(actor: Actor, raw: CreateTicketInput) {
  const ticket = await prisma.$transaction(async (tx) =>
    createTicketInTransaction(tx, actor, raw),
  );
  if (ticket) {
    notifyTicketCreated(ticket, actor);
  }
  return ticket;
}

export async function listTickets(
  actor: Actor,
  options?: {
    skip?: number;
    take?: number;
    q?: string;
    status?: TicketStatus;
    priority?: TicketPriority;
    sort?: "created" | "due" | "priority";
  },
) {
  const visibility = await ticketWhereForRole(actor);
  const and: Prisma.TicketWhereInput[] = [visibility];

  if (options?.status) {
    and.push({ status: options.status });
  }

  if (options?.priority) {
    and.push({ priority: options.priority });
  }

  const q = options?.q?.trim();
  if (q) {
    and.push({
      OR: [
        { subject: { contains: q, mode: "insensitive" } },
        { id: { contains: q, mode: "insensitive" } },
        { createdBy: { name: { contains: q, mode: "insensitive" } } },
      ],
    });
  }

  const where: Prisma.TicketWhereInput =
    and.length === 1 ? and[0]! : { AND: and };

  const orderBy =
    options?.sort === "due"
      ? [{ dueAt: "asc" as const }, { priority: "desc" as const }]
      : options?.sort === "priority"
        ? [{ priority: "desc" as const }, { createdAt: "desc" as const }]
        : { createdAt: "desc" as const };

  return findTickets(prisma, where, {
    skip: options?.skip,
    take: options?.take,
    orderBy,
  });
}

export async function updateTicketMeta(
  actor: Actor,
  ticketId: string,
  raw: UpdateTicketMetaInput,
) {
  if (!(await canReassignTicket(actor))) {
    throw new TicketServiceError("Cannot update ticket meta", "FORBIDDEN");
  }

  const parsed = updateTicketMetaSchema.safeParse(raw);
  if (!parsed.success) {
    throw new TicketServiceError("Invalid ticket meta input", "VALIDATION");
  }

  if (parsed.data.priority === undefined && parsed.data.dueAt === undefined) {
    throw new TicketServiceError("Nothing to update", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const ticket = await findTicketById(tx, ticketId);
    if (!ticket) {
      throw new TicketServiceError("Ticket not found", "NOT_FOUND");
    }
    if (!(await canViewTicket(actor, ticket))) {
      throw new TicketServiceError("Forbidden", "FORBIDDEN");
    }

    await updateTicketRecord(tx, ticketId, {
      ...(parsed.data.priority !== undefined
        ? { priority: parsed.data.priority }
        : {}),
      ...(parsed.data.dueAt !== undefined
        ? {
            dueAt: parsed.data.dueAt
              ? parseDayBound(parsed.data.dueAt, true)
              : null,
          }
        : {}),
    });

    return findTicketById(tx, ticketId);
  });
}

export async function getTicket(actor: Actor, ticketId: string) {
  const ticket = await findTicketById(prisma, ticketId);
  if (!ticket) {
    throw new TicketServiceError("Ticket not found", "NOT_FOUND");
  }
  if (!(await canViewTicket(actor, ticket))) {
    throw new TicketServiceError("Forbidden", "FORBIDDEN");
  }
  return ticket;
}

export async function updateTicketStatus(
  actor: Actor,
  ticketId: string,
  raw: UpdateTicketStatusInput,
) {
  if (!(await canMutateTicketStatus(actor))) {
    throw new TicketServiceError("Cannot change status", "FORBIDDEN");
  }

  const parsed = updateTicketStatusSchema.safeParse(raw);
  if (!parsed.success) {
    throw new TicketServiceError("Invalid status input", "VALIDATION");
  }

  const outcome = await prisma.$transaction(async (tx) => {
    const ticket = await findTicketById(tx, ticketId);
    if (!ticket) {
      throw new TicketServiceError("Ticket not found", "NOT_FOUND");
    }
    if (!(await canViewTicket(actor, ticket))) {
      throw new TicketServiceError("Forbidden", "FORBIDDEN");
    }

    try {
      assertStatusTransition(ticket.status, parsed.data.status);
    } catch (error) {
      if (error instanceof TicketLifecycleError) {
        throw new TicketServiceError(error.message, "LIFECYCLE");
      }
      throw error;
    }

    const from = ticket.status;
    const to = parsed.data.status;

    await updateTicketRecord(tx, ticketId, { status: to });

    await appendStatusChange(tx, {
      ticketId,
      actorId: actor.id,
      from,
      to,
      extraType: extraEventForStatusChange(
        from,
        to,
        parsed.data.markResolvedEvent,
      ),
    });

    return { ticket: await findTicketById(tx, ticketId), from, to };
  });

  if (outcome.ticket) {
    notifyTicketStatusChanged(outcome.ticket, outcome.from, outcome.to, actor);
  }
  return outcome.ticket;
}

export async function reassignTicket(
  actor: Actor,
  ticketId: string,
  raw: ReassignTicketInput,
) {
  if (!(await canReassignTicket(actor))) {
    throw new TicketServiceError("Cannot reassign tickets", "FORBIDDEN");
  }

  const parsed = reassignTicketSchema.safeParse(raw);
  if (!parsed.success) {
    throw new TicketServiceError("Invalid reassign input", "VALIDATION");
  }

  if (
    parsed.data.departmentId === undefined &&
    parsed.data.assignedToId === undefined
  ) {
    throw new TicketServiceError("Nothing to reassign", "VALIDATION");
  }

  const outcome = await prisma.$transaction(async (tx) => {
    const ticket = await findTicketById(tx, ticketId);
    if (!ticket) {
      throw new TicketServiceError("Ticket not found", "NOT_FOUND");
    }
    // CRM may get any ticket; reassign allowed for CRM/admin
    if (!(await canViewTicket(actor, ticket))) {
      throw new TicketServiceError("Forbidden", "FORBIDDEN");
    }

    const previousDepartmentId = ticket.departmentId;
    const previousAssignedToId = ticket.assignedToId;
    let nextDepartmentId = previousDepartmentId;
    const nextAssignedToId =
      parsed.data.assignedToId !== undefined
        ? parsed.data.assignedToId
        : previousAssignedToId;

    if (parsed.data.departmentId) {
      const dept = await findDepartmentById(tx, parsed.data.departmentId);
      if (!dept) {
        throw new TicketServiceError(
          "Department not found",
          "DEPARTMENT_NOT_FOUND",
        );
      }
      nextDepartmentId = dept.id;
    }

    if (nextAssignedToId) {
      const ok = await isUserDepartmentOperator(
        tx,
        nextDepartmentId,
        nextAssignedToId,
      );
      if (!ok) {
        throw new TicketServiceError(
          "Assignee must be an operator of the target department",
          "INVALID_ASSIGNEE",
        );
      }
    }

    // Manual reassignment must NOT advance Department.lastAssignedUserId

    await updateTicketRecord(tx, ticketId, {
      departmentId: nextDepartmentId,
      assignedToId: nextAssignedToId,
    });

    if (nextDepartmentId !== previousDepartmentId) {
      await appendDepartmentChanged(tx, {
        ticketId,
        actorId: actor.id,
        fromDepartmentId: previousDepartmentId,
        toDepartmentId: nextDepartmentId,
      });
    }

    const assigneeChanged = nextAssignedToId !== previousAssignedToId;

    if (assigneeChanged) {
      await appendAssignment(tx, {
        ticketId,
        actorId: actor.id,
        assignedToId: nextAssignedToId,
        previousAssignedToId,
        isReassign: previousAssignedToId != null,
      });
    }

    return {
      ticket: await findTicketById(tx, ticketId),
      assigneeChanged,
      previousAssignedToId,
      nextAssignedToId,
    };
  });

  if (
    outcome.ticket &&
    outcome.assigneeChanged &&
    outcome.nextAssignedToId
  ) {
    if (outcome.previousAssignedToId == null) {
      notifyTicketAssigned(
        outcome.ticket,
        outcome.nextAssignedToId,
        actor,
      );
    } else {
      notifyTicketReassigned(
        outcome.ticket,
        outcome.nextAssignedToId,
        actor,
      );
    }
  }

  return outcome.ticket;
}
