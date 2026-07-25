import { TicketSource, type Prisma, type TicketStatus } from "@prisma/client";

import { DEPARTMENT_SLUGS } from "@/lib/constants/departments";
import { prisma } from "@/lib/db/prisma";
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
  updateTicketStatusSchema,
  type CreateTicketInput,
  type ReassignTicketInput,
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
import { assertTicketsModule } from "./permissions";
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
  if (!canCreateTicket(actor)) {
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
  await assertTicketsModule(actor);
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
  },
) {
  await assertTicketsModule(actor);
  const visibility = await ticketWhereForRole(actor);
  const and: Prisma.TicketWhereInput[] = [visibility];

  if (options?.status) {
    and.push({ status: options.status });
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
  return findTickets(prisma, where, {
    skip: options?.skip,
    take: options?.take,
  });
}

export async function getTicket(actor: Actor, ticketId: string) {
  await assertTicketsModule(actor);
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
  await assertTicketsModule(actor);
  if (!canMutateTicketStatus(actor)) {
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
  await assertTicketsModule(actor);
  if (!canReassignTicket(actor)) {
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
