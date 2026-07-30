import Link from "next/link";

import { AuditEventBadge } from "@/components/audit/audit-event-badge";
import { Alert } from "@/components/ui/alert";
import type { AuditEventDetail } from "@/lib/services/audit/detail";

function formatOccurredAt(value: Date): string {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Tehran",
  }).format(value);
}

type Props = {
  detail: AuditEventDetail;
};

export function AuditDetailView({ detail }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <div className="border border-ink/20 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] text-ink-soft">{"// EVENT"}</p>
            <h2 className="mt-1 text-lg font-bold">{detail.summary}</h2>
            <p
              className="mt-1 font-mono text-xs text-ink-soft"
              data-latin-nums="true"
            >
              {detail.eventType}
            </p>
          </div>
          <AuditEventBadge module={detail.module} />
        </div>
        <dl className="mt-4 grid gap-3 text-sm md:grid-cols-2">
          <div>
            <dt className="text-xs text-ink-soft">زمان</dt>
            <dd data-latin-nums="true">{formatOccurredAt(detail.occurredAt)}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">ماژول</dt>
            <dd>{detail.moduleLabel}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">کنشگر</dt>
            <dd>
              {detail.actorId ? (
                <Link
                  href={`/admin/users/${detail.actorId}`}
                  className="underline-offset-2 hover:underline"
                >
                  {detail.actorName}
                </Link>
              ) : (
                detail.actorName
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-soft">حساسیت</dt>
            <dd>{detail.sensitivityLabel}</dd>
          </div>
          <div className="md:col-span-2">
            <dt className="text-xs text-ink-soft">موجودیت مرتبط</dt>
            <dd>
              <Link
                href={detail.entityHref}
                className="font-mono text-xs underline-offset-2 hover:underline"
                data-latin-nums="true"
              >
                {detail.entityType} · {detail.entityId}
              </Link>
            </dd>
          </div>
        </dl>
      </div>

      {detail.metadataHidden ? (
        <Alert tone="info" title="متادیتا">
          این رویداد حساس است؛ جزئیات payload در UI نمایش داده نمی‌شود.
        </Alert>
      ) : detail.metadataPreview && detail.metadataPreview.length > 0 ? (
        <section className="border border-ink/20 p-4">
          <h3 className="font-mono text-[10px] text-ink-soft">{"// METADATA"}</h3>
          <dl className="mt-3 grid gap-2 text-sm">
            {detail.metadataPreview.map((entry) => (
              <div
                key={entry.key}
                className="grid gap-1 border-b border-ink/10 py-2 md:grid-cols-[160px_1fr]"
              >
                <dt className="font-mono text-xs text-ink-soft">{entry.key}</dt>
                <dd className="break-all text-ink">{entry.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : (
        <Alert tone="info" title="متادیتا">
          payload اضافی برای این رویداد ثبت نشده است.
        </Alert>
      )}
    </div>
  );
}
