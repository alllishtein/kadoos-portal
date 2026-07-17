import Link from "next/link";

type CompanyOption = { id: string; name: string };

type Props = {
  values: Record<string, string | undefined>;
  companies: CompanyOption[];
};

export function ProjectFilters({ values, companies }: Props) {
  return (
    <form
      method="get"
      className="grid grid-cols-1 gap-3 border border-ink/20 p-3 md:grid-cols-4"
    >
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        جستجو
        <input
          name="q"
          defaultValue={values.q ?? ""}
          placeholder="نام / کد / پرونده"
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        شرکت
        <select
          name="companyId"
          defaultValue={values.companyId ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        وضعیت
        <select
          name="isActive"
          defaultValue={values.isActive ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          <option value="true">فعال</option>
          <option value="false">غیرفعال</option>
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
          href="/admin/organizations/projects"
          className="px-3 py-2 text-sm text-ink-soft underline"
        >
          پاک کردن
        </Link>
      </div>
    </form>
  );
}
