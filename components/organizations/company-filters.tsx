import Link from "next/link";
import type { CompanyKind } from "@prisma/client";

import { COMPANY_KIND_LABELS_FA } from "@/lib/constants/organizations";

type Props = {
  values: Record<string, string | undefined>;
};

export function CompanyFilters({ values }: Props) {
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
          placeholder="نام شرکت"
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        نوع
        <select
          name="kind"
          defaultValue={values.kind ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          {(Object.keys(COMPANY_KIND_LABELS_FA) as CompanyKind[]).map((kind) => (
            <option key={kind} value={kind}>
              {COMPANY_KIND_LABELS_FA[kind]}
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
          href="/admin/organizations/companies"
          className="px-3 py-2 text-sm text-ink-soft underline"
        >
          پاک کردن
        </Link>
      </div>
    </form>
  );
}
