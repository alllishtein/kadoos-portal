import type { NotificationDeliveryStatus } from "@prisma/client";

import { Badge } from "@/components/ui/badge";
import { NOTIFICATION_DELIVERY_STATUS_LABELS_FA } from "@/lib/constants/notifications";
import { cn } from "@/lib/utils/cn";

const STATUS_TONE: Record<NotificationDeliveryStatus, string> = {
  PENDING: "border-line/50 bg-line/10",
  SENDING: "border-blueprint/40 bg-blueprint/10",
  SENT: "border-ink/25 bg-paper-dim",
  FAILED: "border-signal/45 bg-signal/10",
  SKIPPED: "border-ink/15 bg-paper text-ink-soft",
  CANCELLED: "border-ink/20 bg-paper-dim text-ink-soft",
};

type Props = {
  status: string;
  className?: string;
};

export function DeliveryStatusBadge({ status, className }: Props) {
  if (status === "RETRIED") {
    return (
      <Badge code="RETRIED" className={cn("border-ink/15 bg-paper text-ink-soft", className)}>
        تلاش قبلی
      </Badge>
    );
  }

  const key = status as NotificationDeliveryStatus;
  const label =
    NOTIFICATION_DELIVERY_STATUS_LABELS_FA[key] ?? status;
  const tone = STATUS_TONE[key] ?? "border-ink/20 bg-paper-dim";

  return (
    <Badge code={status} className={cn(tone, className)}>
      {label}
    </Badge>
  );
}
