import Link from "next/link";

import {
  AUDIT_MODULE_LABELS_FA,
  AUDIT_MODULES,
} from "@/lib/services/audit/dto";
import type { AuditFeedFilters } from "@/lib/services/audit/feed";

type Props = {
  values: AuditFeedFilters;
};

export function AuditFilters({ values }: Props) {
  return (
    <form
      method="get"
      className="grid grid-cols-1 gap-3 border border-ink/20 p-3 md:grid-cols-2 xl:grid-cols-6"
    >
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        ماژول
        <select
          name="module"
          defaultValue={values.module ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        >
          <option value="">همه ماژول‌ها</option>
          {AUDIT_MODULES.map((module) => (
            <option key={module} value={module}>
              {AUDIT_MODULE_LABELS_FA[module]}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        شناسه کنشگر
        <input
          name="actorId"
          defaultValue={values.actorId ?? ""}
          placeholder="شناسه دقیق کاربر"
          className="h-9 border border-ink/25 bg-paper px-2 font-mono text-sm text-ink"
          dir="ltr"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        از تاریخ
        <input
          type="date"
          name="from"
          defaultValue={values.from}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
          dir="ltr"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        تا تاریخ
        <input
          type="date"
          name="to"
          defaultValue={values.to}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
          dir="ltr"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        تعداد در صفحه
        <select
          name="pageSize"
          defaultValue={String(values.pageSize)}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        >
          <option value="10">۱۰</option>
          <option value="25">۲۵</option>
          <option value="50">۵۰</option>
        </select>
      </label>

      <div className="flex items-end gap-2">
        <button
          type="submit"
          className="border border-ink/30 bg-paper-dim px-4 py-2 text-sm"
        >
          اعمال فیلتر
        </button>
        <Link
          href="/admin/audit"
          className="px-2 py-2 text-sm text-ink-soft underline"
        >
          پاک کردن
        </Link>
      </div>
    </form>
  );
}
