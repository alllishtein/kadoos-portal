import Link from "next/link";

import {
  FIELD_MISSION_STATUS_LABELS_FA,
  SITE_VISIT_STATUS_LABELS_FA,
} from "@/lib/constants/operations";

type Option = { id: string; name: string | null; mobile?: string; code?: string | null };

type Props = {
  values: Record<string, string | undefined>;
  projects: Option[];
  inspectors: Option[];
};

export function OperationsCalendarFilters({
  values,
  projects,
  inspectors,
}: Props) {
  const statuses = {
    ...FIELD_MISSION_STATUS_LABELS_FA,
    ...SITE_VISIT_STATUS_LABELS_FA,
  };

  return (
    <form
      action="/admin/operations/calendar"
      className="grid gap-3 border border-ink/20 p-3 md:grid-cols-2 xl:grid-cols-6"
    >
      <input type="hidden" name="view" value={values.view ?? "month"} />
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-soft">سال شمسی</span>
        <input
          name="year"
          inputMode="numeric"
          defaultValue={values.year}
          className="border border-ink/20 bg-paper px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-soft">ماه</span>
        <input
          name="month"
          inputMode="numeric"
          min={1}
          max={12}
          defaultValue={values.month}
          className="border border-ink/20 bg-paper px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-soft">نوع رویداد</span>
        <select
          name="kind"
          defaultValue={values.kind ?? ""}
          className="border border-ink/20 bg-paper px-3 py-2"
        >
          <option value="">همه</option>
          <option value="MISSION">مأموریت</option>
          <option value="SITE_VISIT">بازدید کارگاه</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-soft">وضعیت</span>
        <select
          name="status"
          defaultValue={values.status ?? ""}
          className="border border-ink/20 bg-paper px-3 py-2"
        >
          <option value="">همه وضعیت‌ها</option>
          {Object.entries(statuses).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-soft">پروژه</span>
        <select
          name="projectId"
          defaultValue={values.projectId ?? ""}
          className="border border-ink/20 bg-paper px-3 py-2"
        >
          <option value="">همه پروژه‌ها</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
              {project.code ? ` — ${project.code}` : ""}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-soft">بازرس</span>
        <select
          name="inspectorId"
          defaultValue={values.inspectorId ?? ""}
          className="border border-ink/20 bg-paper px-3 py-2"
        >
          <option value="">همه بازرسان</option>
          {inspectors.map((inspector) => (
            <option key={inspector.id} value={inspector.id}>
              {inspector.name ?? inspector.mobile}
            </option>
          ))}
        </select>
      </label>
      <div className="flex items-end gap-2 xl:col-span-6">
        <button
          type="submit"
          className="border border-blueprint bg-blueprint px-4 py-2 text-sm text-paper"
        >
          اعمال فیلتر
        </button>
        <Link
          href="/admin/operations/calendar"
          className="border border-ink/25 px-3 py-2 text-sm"
        >
          پاک‌کردن
        </Link>
      </div>
    </form>
  );
}
