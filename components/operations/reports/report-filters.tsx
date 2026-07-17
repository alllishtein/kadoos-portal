import Link from "next/link";

type Option = {
  id: string;
  name: string | null;
  mobile?: string;
  code?: string | null;
};

export type OperationsReportFilterValues = {
  year?: string;
  month?: string;
  projectId?: string;
  inspectorId?: string;
};

type Props = {
  action: string;
  values: OperationsReportFilterValues;
  projects: Option[];
  inspectors: Option[];
};

export function OperationsReportFilters({
  action,
  values,
  projects,
  inspectors,
}: Props) {
  return (
    <form
      action={action}
      className="grid gap-3 border border-ink/20 p-3 md:grid-cols-2 xl:grid-cols-5"
    >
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
      <div className="flex items-end gap-2">
        <button
          type="submit"
          className="border border-blueprint bg-blueprint px-4 py-2 text-sm text-paper"
        >
          اعمال
        </button>
        <Link
          href={action}
          className="border border-ink/25 px-3 py-2 text-sm"
        >
          پاک‌کردن
        </Link>
      </div>
    </form>
  );
}

export function OperationsExportLinks({
  values,
  exports,
}: {
  values: OperationsReportFilterValues;
  exports: Array<{ path: string; label: string }>;
}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value) query.set(key, value);
  }
  const suffix = query.size > 0 ? `?${query.toString()}` : "";
  return (
    <div className="flex flex-wrap gap-2">
      {exports.map((item) => (
        <Link
          key={item.path}
          href={`${item.path}${suffix}`}
          prefetch={false}
          className="border border-blueprint px-3 py-2 text-sm text-blueprint"
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}
