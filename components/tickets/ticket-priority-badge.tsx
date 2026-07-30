import type { TicketPriority } from "@prisma/client";

import { cn } from "@/lib/utils/cn";
import { TICKET_PRIORITY_LABELS_FA } from "@/lib/constants/tickets";

const PRIORITY_TONE: Record<TicketPriority, string> = {
  LOW: "border-ink/15 bg-paper-dim text-ink-soft",
  NORMAL: "border-ink/20 bg-paper text-ink-soft",
  HIGH: "border-signal/40 bg-signal/10 text-ink",
  URGENT: "border-signal/50 bg-signal/15 text-signal",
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

export function isTicketOverdue(dueAt: Date | string | null | undefined): boolean {
  if (!dueAt) return false;
  const due = typeof dueAt === "string" ? new Date(dueAt) : dueAt;
  return due.getTime() < Date.now();
}
