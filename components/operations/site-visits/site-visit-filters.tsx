import Link from "next/link";
import type { SiteVisitStatus, VisitDiscipline } from "@prisma/client";

import {
  SITE_VISIT_STATUS_LABELS_FA,
  VISIT_DISCIPLINE_LABELS_FA,
} from "@/lib/constants/operations";

type Props = {
  values: Record<string, string | undefined>;
  projects: Array<{ id: string; name: string }>;
};

export function SiteVisitFilters({ values, projects }: Props) {
  return (
    <form
      method="get"
      className="grid grid-cols-1 gap-3 border border-ink/20 p-3 md:grid-cols-3"
    >
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        جستجو در خلاصه
        <input
          name="q"
          defaultValue={values.q ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        وضعیت
        <select
          name="status"
          defaultValue={values.status ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          {(Object.keys(SITE_VISIT_STATUS_LABELS_FA) as SiteVisitStatus[]).map(
            (s) => (
              <option key={s} value={s}>
                {SITE_VISIT_STATUS_LABELS_FA[s]}
              </option>
            ),
          )}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        رشته
        <select
          name="discipline"
          defaultValue={values.discipline ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          {(Object.keys(VISIT_DISCIPLINE_LABELS_FA) as VisitDiscipline[]).map(
            (d) => (
              <option key={d} value={d}>
                {VISIT_DISCIPLINE_LABELS_FA[d]}
              </option>
            ),
          )}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        پروژه
        <select
          name="projectId"
          defaultValue={values.projectId ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        از تاریخ
        <input
          type="date"
          name="dateFrom"
          defaultValue={values.dateFrom ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
          data-latin-nums="true"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        تا تاریخ
        <input
          type="date"
          name="dateTo"
          defaultValue={values.dateTo ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
          data-latin-nums="true"
        />
      </label>
      <div className="flex items-end gap-2 md:col-span-3">
        <button
          type="submit"
          className="border border-ink/30 bg-paper-dim px-4 py-2 text-sm"
        >
          اعمال فیلتر
        </button>
        <Link
          href="/admin/site-visits"
          className="px-3 py-2 text-sm text-ink-soft underline"
        >
          پاک کردن
        </Link>
      </div>
    </form>
  );
}
