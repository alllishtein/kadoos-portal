import type { TaskPriority } from "@prisma/client";

import { cn } from "@/lib/utils/cn";

const PRIORITY_DOT: Record<TaskPriority, string> = {
  HIGH: "bg-signal",
  NORMAL: "bg-blueprint",
  LOW: "bg-ink/30",
};

const PRIORITY_LABEL: Record<TaskPriority, string> = {
  HIGH: "بالا",
  NORMAL: "عادی",
  LOW: "پایین",
};

type Props = {
  priority: TaskPriority;
  className?: string;
  showLabel?: boolean;
};

/** Compact priority indicator — color dot (Badge is too heavy for list rows). */
export function TaskPriorityBadge({
  priority,
  className,
  showLabel = false,
}: Props) {
  return (
    <span
      className={cn("inline-flex items-center gap-1.5", className)}
      title={PRIORITY_LABEL[priority]}
    >
      <span
        className={cn("inline-block size-2 shrink-0 rounded-full", PRIORITY_DOT[priority])}
        aria-hidden
      />
      {showLabel ? (
        <span className="text-xs text-ink-soft">{PRIORITY_LABEL[priority]}</span>
      ) : (
        <span className="sr-only">{PRIORITY_LABEL[priority]}</span>
      )}
    </span>
  );
}
