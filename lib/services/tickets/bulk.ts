import { z } from "zod";
import { TicketStatus } from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import {
  canMutateTicketStatus,
  canReassignTicket,
} from "@/lib/services/crm/visibility";
import {
  bulkTicketActionSchema,
  type BulkTicketActionInput,
} from "@/lib/validations/tickets";

import { TicketServiceError } from "./errors";
import { reassignTicket, updateTicketStatus } from "./tickets";

export type BulkTicketFailure = {
  id: string;
  code: string;
  message: string;
};

export type BulkTicketActionResult = {
  total: number;
  succeeded: number;
  failed: BulkTicketFailure[];
};

const ERROR_MESSAGES_FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "تیکت یافت نشد.",
  VALIDATION: "اطلاعات نامعتبر است.",
  DEPARTMENT_NOT_FOUND: "دپارتمان یافت نشد.",
  INVALID_ASSIGNEE: "کاربر انتخاب‌شده اپراتور دپارتمان نیست.",
  LIFECYCLE: "تغییر وضعیت مجاز نیست.",
};

function faMessage(code: string): string {
  return ERROR_MESSAGES_FA[code] ?? "عملیات انجام نشد.";
}

function mapError(id: string, error: unknown): BulkTicketFailure {
  if (error instanceof TicketServiceError) {
    return { id, code: error.code, message: faMessage(error.code) };
  }
  return { id, code: "INTERNAL", message: "خطای سرور." };
}

async function assertBulkAccess(
  actor: Actor,
  input: BulkTicketActionInput,
): Promise<void> {
  if (input.action === "REASSIGN") {
    if (!(await canReassignTicket(actor))) {
      throw new TicketServiceError("Cannot reassign tickets", "FORBIDDEN");
    }
    return;
  }
  if (!(await canMutateTicketStatus(actor))) {
    throw new TicketServiceError("Cannot change status", "FORBIDDEN");
  }
}

export async function bulkTicketAction(
  actor: Actor,
  raw: unknown,
): Promise<BulkTicketActionResult> {
  const parsed = bulkTicketActionSchema.safeParse(raw);
  if (!parsed.success) {
    throw new TicketServiceError("Invalid bulk input", "VALIDATION");
  }

  const input = parsed.data;
  await assertBulkAccess(actor, input);

  const uniqueIds = [...new Set(input.ticketIds)];
  const failed: BulkTicketFailure[] = [];
  let succeeded = 0;

  for (const ticketId of uniqueIds) {
    try {
      if (input.action === "REASSIGN") {
        await reassignTicket(actor, ticketId, {
          departmentId: input.departmentId,
          assignedToId: input.assignedToId,
        });
      } else {
        const status =
          input.action === "CLOSE" ? TicketStatus.CLOSED : input.status;
        await updateTicketStatus(actor, ticketId, {
          status,
          markResolvedEvent:
            input.action === "SET_STATUS" ? input.markResolvedEvent : undefined,
        });
      }
      succeeded += 1;
    } catch (error) {
      failed.push(mapError(ticketId, error));
    }
  }

  return {
    total: uniqueIds.length,
    succeeded,
    failed,
  };
}
