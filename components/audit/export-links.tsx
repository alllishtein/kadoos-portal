import Link from "next/link";

import type { AuditFeedFilters } from "@/lib/services/audit/feed";

type Props = {
  values: AuditFeedFilters;
};

function exportHref(values: AuditFeedFilters): string {
  const query = new URLSearchParams();
  if (values.module) query.set("module", values.module);
  if (values.actorId) query.set("actorId", values.actorId);
  query.set("from", values.from);
  query.set("to", values.to);
  return `/api/admin/audit/export?${query.toString()}`;
}

export function AuditExportLinks({ values }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={exportHref(values)}
        prefetch={false}
        className="border border-blueprint px-3 py-2 text-sm text-blueprint hover:bg-paper-dim"
      >
        خروجی CSV
      </Link>
      <p className="text-xs text-ink-soft">
        حداکثر ۹۰ روز و ۱۰٬۰۰۰ ردیف · فقط SUPER_ADMIN
      </p>
    </div>
  );
}
