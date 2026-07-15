import type { TicketStatus } from "@prisma/client";

const ALLOWED: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ["PENDING", "CLOSED"],
  PENDING: ["OPEN", "CLOSED"],
  CLOSED: ["OPEN"],
};

export class TicketLifecycleError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "INVALID_TRANSITION"
      | "SAME_STATUS" = "INVALID_TRANSITION",
  ) {
    super(message);
    this.name = "TicketLifecycleError";
  }
}

export function assertStatusTransition(
  from: TicketStatus,
  to: TicketStatus,
): void {
  if (from === to) {
    throw new TicketLifecycleError("Status unchanged", "SAME_STATUS");
  }
  if (!ALLOWED[from].includes(to)) {
    throw new TicketLifecycleError(
      `Cannot transition from ${from} to ${to}`,
      "INVALID_TRANSITION",
    );
  }
}

/** Extra timeline event alongside STATUS_CHANGED */
export function extraEventForStatusChange(
  from: TicketStatus,
  to: TicketStatus,
  markResolvedEvent?: boolean,
): "CLOSED" | "REOPENED" | "RESOLVED" | undefined {
  if (to === "CLOSED") return "CLOSED";
  if (from === "CLOSED" && to === "OPEN") return "REOPENED";
  if (markResolvedEvent && to === "PENDING") return "RESOLVED";
  return undefined;
}
