import type { TicketDueAtSource, TicketPriority, TicketStatus } from "@prisma/client";

import { cn } from "@/lib/utils/cn";
import { TICKET_PRIORITY_LABELS_FA } from "@/lib/constants/tickets";
import {
  computeTicketSlaBucket,
  type TicketSlaBucket,
} from "@/lib/services/tickets/sla";

const PRIORITY_TONE: Record<TicketPriority, string> = {
  LOW: "border-ink/15 bg-paper-dim text-ink-soft",
  NORMAL: "border-ink/20 bg-paper text-ink-soft",
  HIGH: "border-signal/40 bg-signal/10 text-ink",
  URGENT: "border-signal/50 bg-signal/15 text-signal",
};

const SLA_BUCKET_TONE: Record<"at_risk" | "breached", string> = {
  at_risk: "border-signal/35 bg-signal/10 text-ink",
  breached: "border-signal/50 bg-signal/15 text-signal",
};

const SLA_BUCKET_LABELS_FA: Record<"at_risk" | "breached", string> = {
  at_risk: "در خطر",
  breached: "نقض‌شده",
};

export const TICKET_DUE_AT_SOURCE_LABELS_FA: Record<TicketDueAtSource, string> =
  {
    MANUAL: "دستی",
    SLA: "از سیاست دپارتمان",
  };

type Props = {
  priority: TicketPriority;
  className?: string;
};

export function TicketPriorityBadge({ priority, className }: Props) {
  return (
    <span
      className={cn(
        "inline-flex border px-2 py-0.5 font-mono text-[10px] tracking-wide",
        PRIORITY_TONE[priority],
        className,
      )}
    >
      {TICKET_PRIORITY_LABELS_FA[priority]}
    </span>
  );
}

type SlaBadgeProps = {
  dueAt: Date | string | null | undefined;
  createdAt: Date | string;
  status: TicketStatus;
  className?: string;
};

/** At-risk / breached only — on-track and un-SLA'd render nothing. */
export function TicketSlaBadge({
  dueAt,
  createdAt,
  status,
  className,
}: SlaBadgeProps) {
  const bucket = computeTicketSlaBucket({ dueAt, createdAt, status });
  if (bucket !== "at_risk" && bucket !== "breached") return null;

  return (
    <span
      className={cn(
        "inline-flex border px-2 py-0.5 font-mono text-[10px] tracking-wide",
        SLA_BUCKET_TONE[bucket],
        className,
      )}
      title={bucket === "breached" ? "سررسید گذشته" : "کمتر از ۲۰٪ زمان SLA"}
    >
      {SLA_BUCKET_LABELS_FA[bucket]}
    </span>
  );
}

export function ticketSlaBucket(
  dueAt: Date | string | null | undefined,
  createdAt: Date | string,
  status: TicketStatus,
): TicketSlaBucket {
  return computeTicketSlaBucket({ dueAt, createdAt, status });
}

/**
 * Call-site contract unchanged: null/absent dueAt → false; past dueAt → true.
 * Aligns with ADR-044 "breached" for dated tickets (CLOSED not considered here —
 * callers only style due chips).
 */
export function isTicketOverdue(dueAt: Date | string | null | undefined): boolean {
  if (!dueAt) return false;
  const due = typeof dueAt === "string" ? new Date(dueAt) : dueAt;
  return due.getTime() < Date.now();
}
