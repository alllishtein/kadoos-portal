import Link from "next/link";

import { AuditEventBadge } from "@/components/audit/audit-event-badge";
import { Alert } from "@/components/ui/alert";
import type { AuditFeedItem } from "@/lib/services/audit/dto";

function formatOccurredAt(value: Date): string {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(value);
}

type Props = {
  items: AuditFeedItem[];
  /**
   * `admin` keeps SUPER_ADMIN deep-links.
   * `plain` is for staff profile activity — no /admin/* hrefs.
   */
  linkMode?: "admin" | "plain";
};

export function AuditTable({ items, linkMode = "admin" }: Props) {
  if (items.length === 0) {
    return (
      <Alert tone="info" title="رویدادی نیست">
        در بازه و فیلتر انتخاب‌شده رویدادی یافت نشد.
      </Alert>
    );
  }

  const plain = linkMode === "plain";

  return (
    <div className="overflow-x-auto border border-ink/20">
      <table className="w-full min-w-[920px] text-sm">
        <thead>
          <tr className="border-b border-ink/20 bg-paper-dim/70 text-start">
            <th className="px-3 py-2 font-mono text-[10px] font-normal">زمان</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">
              ماژول
            </th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">
              رویداد
            </th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">
              کنشگر
            </th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">
              منبع
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr
              key={`${item.module}:${item.id}`}
              className="border-b border-ink/10 align-top hover:bg-paper-dim/40"
            >
              <td
                className="whitespace-nowrap px-3 py-3 text-xs text-ink-soft"
                data-latin-nums="true"
              >
                {formatOccurredAt(item.occurredAt)}
              </td>
              <td className="px-3 py-3">
                <AuditEventBadge module={item.module} />
              </td>
              <td className="px-3 py-3">
                {plain ? (
                  <span className="font-medium">{item.summary}</span>
                ) : (
                  <Link
                    href={`/admin/audit/${item.id}`}
                    className="font-medium underline-offset-2 hover:underline"
                  >
                    {item.summary}
                  </Link>
                )}
                <p
                  className="mt-1 font-mono text-[10px] text-ink-soft"
                  data-latin-nums="true"
                >
                  {item.eventType}
                </p>
              </td>
              <td className="px-3 py-3">
                {!plain && item.actorId ? (
                  <Link
                    href={`/admin/users/${item.actorId}`}
                    className="underline-offset-2 hover:underline"
                  >
                    {item.actorName}
                  </Link>
                ) : (
                  item.actorName
                )}
              </td>
              <td className="px-3 py-3">
                {plain ? (
                  <span
                    className="font-mono text-xs text-ink-soft"
                    data-latin-nums="true"
                  >
                    {item.entityType} · {item.entityId.slice(0, 10)}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className="font-mono text-xs text-ink-soft underline-offset-2 hover:text-ink hover:underline"
                    data-latin-nums="true"
                  >
                    {item.entityType} · {item.entityId.slice(0, 10)}
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
