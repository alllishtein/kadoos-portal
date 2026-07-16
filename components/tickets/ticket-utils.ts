import type { TicketStatus } from "@prisma/client";

/** Mirrors lib/services/tickets/lifecycle.ts — do not invent extra transitions. */
export const ALLOWED_STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ["PENDING", "CLOSED"],
  PENDING: ["OPEN", "CLOSED"],
  CLOSED: ["OPEN"],
};

export function formatTicketDate(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function displayUserName(user: {
  name?: string | null;
  mobile?: string | null;
} | null | undefined): string {
  if (!user) return "—";
  if (user.name?.trim()) return user.name.trim();
  if (user.mobile) return user.mobile;
  return "—";
}
