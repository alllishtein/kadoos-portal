import type { TicketStatus } from "@prisma/client";

import { Badge } from "@/components/ui/badge";
import { TICKET_STATUS_LABELS_FA } from "@/lib/constants/tickets";
import { cn } from "@/lib/utils/cn";

const STATUS_TONE: Record<TicketStatus, string> = {
  OPEN: "border-line/50 bg-line/10",
  PENDING: "border-signal/40 bg-signal/10",
  CLOSED: "border-ink/20 bg-paper-dim",
};

type TicketStatusBadgeProps = {
  status: TicketStatus;
  className?: string;
};

export function TicketStatusBadge({ status, className }: TicketStatusBadgeProps) {
  return (
    <Badge className={cn(STATUS_TONE[status], className)}>
      {TICKET_STATUS_LABELS_FA[status]}
    </Badge>
  );
}
