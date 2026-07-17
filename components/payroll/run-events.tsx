import { PAYROLL_RUN_EVENT_TYPE_LABELS_FA } from "@/lib/constants/payroll";

type EventRow = {
  id: string;
  type: string;
  createdAt: string | Date;
  meta: unknown;
  actor: { name: string | null; role: string } | null;
};

type Props = {
  events: EventRow[];
};

function formatMeta(meta: unknown): string | null {
  if (!meta || typeof meta !== "object") return null;
  const m = meta as Record<string, unknown>;
  const parts: string[] = [];

  if (typeof m.reason === "string" && m.reason.trim()) {
    parts.push(`دلیل: ${m.reason}`);
  }
  if (typeof m.from === "string" && typeof m.to === "string") {
    parts.push(`${m.from} → ${m.to}`);
  }
  if (typeof m.action === "string") parts.push(m.action);
  if (typeof m.skippedCount === "number" && m.skippedCount > 0) {
    parts.push(`ردشده: ${m.skippedCount}`);
  }
  if (Array.isArray(m.skipped) && m.skipped.length > 0) {
    const preview = m.skipped
      .slice(0, 5)
      .map((s) => {
        if (!s || typeof s !== "object") return "?";
        const row = s as { employeeNumber?: string; reason?: string };
        return `${row.employeeNumber ?? "?"} (${row.reason ?? ""})`;
      })
      .join("، ");
    parts.push(preview + (m.skipped.length > 5 ? "…" : ""));
  }
  if (typeof m.employeeCount === "number") {
    parts.push(`کارمند: ${m.employeeCount}`);
  }
  if (typeof m.lineId === "string") {
    parts.push(`خط: ${m.lineId.slice(0, 8)}…`);
  }
  if (typeof m.transactionNumber === "string") {
    parts.push(`سند مالی: ${m.transactionNumber}`);
  }
  if (typeof m.amount === "string" || typeof m.amount === "number") {
    parts.push(`مبلغ: ${Number(m.amount).toLocaleString("fa-IR")}`);
  }
  return parts.length ? parts.join(" · ") : null;
}

export function RunEvents({ events }: Props) {
  return (
    <div className="border border-ink/15 p-4">
      <p className="mb-3 text-sm font-bold">رویدادها</p>
      {events.length === 0 ? (
        <p className="text-sm text-ink-soft">رویدادی ثبت نشده است.</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {events.map((event, index) => {
            const metaText = formatMeta(event.meta);
            return (
              <li
                key={event.id}
                className="border-s-2 border-line ps-3 text-sm"
              >
                <p className="font-medium">
                  <span
                    className="font-mono text-xs text-ink-soft"
                    data-latin-nums="true"
                  >
                    {index + 1}.
                  </span>{" "}
                  {PAYROLL_RUN_EVENT_TYPE_LABELS_FA[event.type] ?? event.type}
                </p>
                <p className="text-xs text-ink-soft">
                  {new Date(event.createdAt).toLocaleString("fa-IR")}
                  {event.actor?.name ? ` · ${event.actor.name}` : ""}
                  {event.actor?.role ? ` (${event.actor.role})` : ""}
                </p>
                {metaText ? (
                  <p
                    className="mt-1 text-xs text-ink-soft"
                    data-latin-nums="true"
                  >
                    {metaText}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
