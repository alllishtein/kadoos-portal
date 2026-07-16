import type { TicketEventType } from "@prisma/client";

import {
  displayUserName,
  formatTicketDate,
} from "@/components/tickets/ticket-utils";
import { TICKET_EVENT_TYPE_LABELS_FA } from "@/lib/constants/tickets";

export type TimelineEvent = {
  id: string;
  type: TicketEventType;
  meta: unknown;
  createdAt: Date | string;
  actor: { name?: string | null; mobile?: string | null } | null;
};

type TicketTimelineProps = {
  events: TimelineEvent[];
};

function formatMeta(meta: unknown): string | null {
  if (meta == null) return null;
  if (typeof meta !== "object") return String(meta);
  try {
    return JSON.stringify(meta);
  } catch {
    return null;
  }
}

export function TicketTimeline({ events }: TicketTimelineProps) {
  if (events.length === 0) {
    return (
      <p className="text-sm text-ink-soft">هنوز رویدادی در تایم‌لاین ثبت نشده است.</p>
    );
  }

  return (
    <ol className="flex flex-col border border-ink/20">
      {events.map((event, index) => {
        const metaText = formatMeta(event.meta);
        return (
          <li
            key={event.id}
            className="border-b border-ink/10 px-3 py-3 last:border-b-0"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm font-medium text-ink">
                <span
                  className="me-2 font-mono text-[10px] text-ink-soft"
                  data-latin-nums="true"
                >
                  T-{String(index + 1).padStart(2, "0")}
                </span>
                {TICKET_EVENT_TYPE_LABELS_FA[event.type]}
              </p>
              <time
                className="font-mono text-[10px] text-ink-soft"
                data-latin-nums="true"
              >
                {formatTicketDate(event.createdAt)}
              </time>
            </div>
            <p className="mt-1 text-xs text-ink-soft">
              توسط {displayUserName(event.actor)}
            </p>
            {metaText ? (
              <p
                className="mt-2 overflow-x-auto font-mono text-[10px] text-ink-soft"
                data-latin-nums="true"
              >
                {metaText}
              </p>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
