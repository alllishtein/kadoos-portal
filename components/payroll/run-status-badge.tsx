import type { PayrollRunStatus } from "@prisma/client";

import { Badge } from "@/components/ui/badge";
import { PAYROLL_RUN_STATUS_LABELS_FA } from "@/lib/constants/payroll";
import { cn } from "@/lib/utils/cn";

const STATUS_CLASS: Record<PayrollRunStatus, string> = {
  DRAFT: "border-ink/20 bg-paper-dim/60 text-ink",
  GENERATED: "border-line/50 bg-line/10 text-ink",
  IN_REVIEW: "border-blueprint/40 bg-blueprint/10 text-ink",
  APPROVED: "border-blueprint/50 bg-blueprint/15 text-ink",
  LOCKED: "border-ink/40 bg-ink/5 text-ink",
  PAID: "border-blueprint/60 bg-blueprint/20 text-ink",
  VOIDED: "border-signal/40 bg-signal/10 text-ink",
};

type Props = {
  status: PayrollRunStatus;
  className?: string;
};

export function RunStatusBadge({ status, className }: Props) {
  return (
    <Badge className={cn(STATUS_CLASS[status], className)}>
      {PAYROLL_RUN_STATUS_LABELS_FA[status]}
    </Badge>
  );
}
