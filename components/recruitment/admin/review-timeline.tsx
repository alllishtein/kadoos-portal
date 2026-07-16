import type { RecruitmentEventType } from "@prisma/client";

import { RECRUITMENT_EVENT_LABELS_FA } from "@/lib/constants/recruitment-review";

type EventItem = {
  id: string;
  type: RecruitmentEventType;
  meta: unknown;
  createdAt: Date | string;
  actor: { name: string | null; mobile: string } | null;
};

type Props = {
  events: EventItem[];
};

export function ReviewTimeline({ events }: Props) {
  if (events.length === 0) {
    return <p className="text-sm text-ink-soft">هنوز رویدادی ثبت نشده است.</p>;
  }

  return (
    <ol className="flex flex-col border border-ink/20">
      {events.map((event, index) => (
        <li
          key={event.id}
          className="border-b border-ink/10 px-3 py-3 last:border-b-0"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-medium">
              <span className="me-2 font-mono text-[10px] text-ink-soft" data-latin-nums="true">
                E-{String(index + 1).padStart(2, "0")}
              </span>
              {RECRUITMENT_EVENT_LABELS_FA[event.type]}
            </p>
            <time className="font-mono text-[10px] text-ink-soft" data-latin-nums="true">
              {new Intl.DateTimeFormat("fa-IR", {
                dateStyle: "short",
                timeStyle: "short",
              }).format(new Date(event.createdAt))}
            </time>
          </div>
          <p className="mt-1 text-xs text-ink-soft">
            {event.actor?.name ?? event.actor?.mobile ?? "سیستم"}
          </p>
          {event.meta ? (
            <p className="mt-2 overflow-x-auto font-mono text-[10px] text-ink-soft" data-latin-nums="true">
              {JSON.stringify(event.meta)}
            </p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
