import Link from "next/link";
import type { Role } from "@prisma/client";

import { ROLE_LABELS_FA } from "@/lib/constants/roles";

type Props = {
  values: Record<string, string | undefined>;
  /** Roles shown in filter; defaults to all labels. */
  roleOptions?: Role[];
};

export function UserFilters({ values, roleOptions }: Props) {
  const ROLE_OPTIONS = roleOptions ?? (Object.keys(ROLE_LABELS_FA) as Role[]);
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
          placeholder="نام یا موبایل"
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        نقش
        <select
          name="role"
          defaultValue={values.role ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          {ROLE_OPTIONS.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS_FA[role]}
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
          href="/admin/users"
          className="px-3 py-2 text-sm text-ink-soft underline"
        >
          پاک کردن
        </Link>
      </div>
    </form>
  );
}
