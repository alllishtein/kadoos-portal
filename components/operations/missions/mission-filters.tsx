import Link from "next/link";
import type { FieldMissionStatus, MissionAgency } from "@prisma/client";

import {
  FIELD_MISSION_STATUS_LABELS_FA,
  MISSION_AGENCY_LABELS_FA,
} from "@/lib/constants/operations";

type Props = {
  values: Record<string, string | undefined>;
  companies: Array<{ id: string; name: string }>;
};

export function MissionFilters({ values, companies }: Props) {
  return (
    <form
      method="get"
      className="grid grid-cols-1 gap-3 border border-ink/20 p-3 md:grid-cols-3"
    >
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        جستجو در توضیحات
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
          {(Object.keys(FIELD_MISSION_STATUS_LABELS_FA) as FieldMissionStatus[]).map(
            (s) => (
              <option key={s} value={s}>
                {FIELD_MISSION_STATUS_LABELS_FA[s]}
              </option>
            ),
          )}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        ارگان
        <select
          name="agency"
          defaultValue={values.agency ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          {(Object.keys(MISSION_AGENCY_LABELS_FA) as MissionAgency[]).map((a) => (
            <option key={a} value={a}>
              {MISSION_AGENCY_LABELS_FA[a]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        شرکت
        <select
          name="companyId"
          defaultValue={values.companyId ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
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
        <Link href="/admin/missions" className="px-3 py-2 text-sm text-ink-soft underline">
          پاک کردن
        </Link>
      </div>
    </form>
  );
}
