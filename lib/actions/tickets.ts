"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAuth, UnauthorizedError } from "@/lib/auth/session";
import type { Actor } from "@/lib/services/crm/visibility";
import { revalidateDashboardCache } from "@/lib/services/dashboard/cache";
import {
  canCreateTicket,
  canMutateTicketStatus,
  canReassignTicket,
} from "@/lib/services/crm/visibility";
import { addTicketReply } from "@/lib/services/tickets/replies";
import {
  TicketServiceError,
  createTicket,
  reassignTicket,
  updateTicketMeta,
  updateTicketStatus,
} from "@/lib/services/tickets/tickets";
import { bulkTicketAction } from "@/lib/services/tickets/bulk";
import type {
  AddTicketReplyInput,
  BulkTicketActionInput,
  CreateTicketInput,
  ReassignTicketInput,
  UpdateTicketMetaInput,
  UpdateTicketStatusInput,
} from "@/lib/validations/tickets";

export type TicketActionResult =
  | { ok: true }
  | { ok: true; ticketId: string }
  | { ok: false; code: string; message: string };

export type BulkTicketActionResult =
  | {
      ok: true;
      total: number;
      succeeded: number;
      failed: number;
      failures: Array<{ id: string; code: string; message: string }>;
    }
  | { ok: false; code: string; message: string };

const ERROR_MESSAGES_FA: Record<string, string> = {
  FORBIDDEN: "دسترسی مجاز نیست.",
  NOT_FOUND: "تیکت یافت نشد.",
  VALIDATION: "اطلاعات واردشده نامعتبر است.",
  DEPARTMENT_NOT_FOUND: "دپارتمان یافت نشد.",
  INVALID_ASSIGNEE: "کاربر انتخاب‌شده اپراتور این دپارتمان نیست.",
  LIFECYCLE: "تغییر وضعیت مجاز نیست.",
  UNAUTHORIZED: "لطفاً دوباره وارد شوید.",
  INTERNAL: "خطای سرور. لطفاً دوباره تلاش کنید.",
};

function faMessage(code: string): string {
  return ERROR_MESSAGES_FA[code] ?? ERROR_MESSAGES_FA.INTERNAL;
}

async function getActor(): Promise<Actor> {
  const user = await requireAuth();
  return { id: user.id, role: user.role, appRoleId: user.appRoleId };
}

function mapError(error: unknown): TicketActionResult {
  if (error instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", message: faMessage("UNAUTHORIZED") };
  }
  if (error instanceof TicketServiceError) {
    return { ok: false, code: error.code, message: faMessage(error.code) };
  }
  console.error("[tickets.action]", error);
  return { ok: false, code: "INTERNAL", message: faMessage("INTERNAL") };
}

function revalidateTicketPaths(ticketId?: string) {
  revalidatePath("/tickets");
  revalidateDashboardCache();
  if (ticketId) {
    revalidatePath(`/tickets/${ticketId}`);
  }
}

export async function createTicketAction(
  raw: CreateTicketInput,
): Promise<TicketActionResult> {
  let ticketId: string;
  try {
    const actor = await getActor();
    if (!(await canCreateTicket(actor))) {
      return { ok: false, code: "FORBIDDEN", message: faMessage("FORBIDDEN") };
    }
    const ticket = await createTicket(actor, raw);
    if (!ticket) {
      return { ok: false, code: "INTERNAL", message: faMessage("INTERNAL") };
    }
    ticketId = ticket.id;
    revalidateTicketPaths(ticket.id);
  } catch (error) {
    return mapError(error);
  }
  redirect(`/tickets/${ticketId}`);
}

export async function addTicketReplyAction(
  ticketId: string,
  raw: AddTicketReplyInput,
): Promise<TicketActionResult> {
  try {
    const actor = await getActor();
    await addTicketReply(actor, ticketId, raw);
    revalidateTicketPaths(ticketId);
    return { ok: true };
  } catch (error) {
    return mapError(error);
  }
}

export async function updateTicketStatusAction(
  ticketId: string,
  raw: UpdateTicketStatusInput,
): Promise<TicketActionResult> {
  try {
    const actor = await getActor();
    if (!(await canMutateTicketStatus(actor))) {
      return { ok: false, code: "FORBIDDEN", message: faMessage("FORBIDDEN") };
    }
    await updateTicketStatus(actor, ticketId, raw);
    revalidateTicketPaths(ticketId);
    return { ok: true };
  } catch (error) {
    return mapError(error);
  }
}

export async function reassignTicketAction(
  ticketId: string,
  raw: ReassignTicketInput,
): Promise<TicketActionResult> {
  try {
    const actor = await getActor();
    if (!(await canReassignTicket(actor))) {
      return { ok: false, code: "FORBIDDEN", message: faMessage("FORBIDDEN") };
    }
    await reassignTicket(actor, ticketId, raw);
    revalidateTicketPaths(ticketId);
    return { ok: true };
  } catch (error) {
    return mapError(error);
  }
}

export async function updateTicketMetaAction(
  ticketId: string,
  raw: UpdateTicketMetaInput,
): Promise<TicketActionResult> {
  try {
    const actor = await getActor();
    if (!(await canReassignTicket(actor))) {
      return { ok: false, code: "FORBIDDEN", message: faMessage("FORBIDDEN") };
    }
    await updateTicketMeta(actor, ticketId, raw);
    revalidateTicketPaths(ticketId);
    return { ok: true };
  } catch (error) {
    return mapError(error);
  }
}

export async function bulkTicketActionAction(
  raw: BulkTicketActionInput,
): Promise<BulkTicketActionResult> {
  try {
    const actor = await getActor();
    const result = await bulkTicketAction(actor, raw);
    revalidateTicketPaths();
    return {
      ok: true,
      total: result.total,
      succeeded: result.succeeded,
      failed: result.failed.length,
      failures: result.failed,
    };
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return { ok: false, code: "UNAUTHORIZED", message: faMessage("UNAUTHORIZED") };
    }
    if (error instanceof TicketServiceError) {
      return { ok: false, code: error.code, message: faMessage(error.code) };
    }
    console.error("[tickets.bulkAction]", error);
    return { ok: false, code: "INTERNAL", message: faMessage("INTERNAL") };
  }
}
