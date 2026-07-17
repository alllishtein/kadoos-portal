import Link from "next/link";
import type { Role } from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import { RoleBadge } from "@/components/users/role-badge";
import { StatusBadge } from "@/components/users/status-badge";
import { formatPersianDate } from "@/lib/utils/persian-date";

export type UserRow = {
  id: string;
  name: string | null;
  mobile: string;
  email: string | null;
  role: Role;
  isActive: boolean;
  createdAt: Date;
};

type Props = { items: UserRow[] };

export function UserTable({ items }: Props) {
  if (items.length === 0) {
    return (
      <Alert tone="info" title="کاربری نیست">
        با این فیلتر موردی یافت نشد.
      </Alert>
    );
  }

  return (
    <div className="overflow-x-auto border border-ink/20">
      <table className="w-full min-w-[780px] text-sm">
        <thead>
          <tr className="border-b border-ink/20 bg-paper-dim/70 text-start">
            <th className="px-3 py-2 font-mono text-[10px] font-normal">نام</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">
              موبایل
            </th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">نقش</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">وضعیت</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">
              ایجاد
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => (
            <tr
              key={row.id}
              className="border-b border-ink/10 hover:bg-paper-dim/40"
            >
              <td className="px-3 py-2">
                <Link
                  href={`/admin/users/${row.id}`}
                  className="underline-offset-2 hover:underline"
                >
                  {row.name?.trim() || "بدون نام"}
                </Link>
                {row.email ? (
                  <p className="font-mono text-[10px] text-ink-soft">
                    {row.email}
                  </p>
                ) : null}
              </td>
              <td className="px-3 py-2 font-mono" data-latin-nums="true">
                {row.mobile}
              </td>
              <td className="px-3 py-2">
                <RoleBadge role={row.role} />
              </td>
              <td className="px-3 py-2">
                <StatusBadge isActive={row.isActive} />
              </td>
              <td className="px-3 py-2 text-ink-soft" data-latin-nums="true">
                {formatPersianDate(row.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
