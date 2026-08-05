import Link from "next/link";
import type { Role } from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import {
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/ui/responsive-table";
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

const columns: ResponsiveTableColumn<UserRow>[] = [
  {
    id: "name",
    header: "نام",
    cell: (row) => (
      <>
        <Link
          href={`/admin/users/${row.id}`}
          className="underline-offset-2 hover:underline"
        >
          {row.name?.trim() || "بدون نام"}
        </Link>
        {row.email ? (
          <p className="font-mono text-[10px] text-ink-soft">{row.email}</p>
        ) : null}
      </>
    ),
    card: {
      role: "primary",
      value: (row) => (
        <>
          {row.name?.trim() || "بدون نام"}
          {row.email ? (
            <p className="mt-0.5 font-mono text-[10px] font-normal text-ink-soft">
              {row.email}
            </p>
          ) : null}
        </>
      ),
    },
  },
  {
    id: "mobile",
    header: "موبایل",
    cellClassName: "font-mono",
    cell: (row) => <span data-latin-nums="true">{row.mobile}</span>,
    card: { role: "field", label: "موبایل" },
  },
  {
    id: "role",
    header: "نقش",
    cell: (row) => <RoleBadge role={row.role} />,
    card: {
      role: "secondary",
      value: (row) => (
        <>
          <RoleBadge role={row.role} />
          <StatusBadge isActive={row.isActive} />
        </>
      ),
    },
  },
  {
    id: "status",
    header: "وضعیت",
    cell: (row) => <StatusBadge isActive={row.isActive} />,
  },
  {
    id: "createdAt",
    header: "ایجاد",
    cellClassName: "text-ink-soft",
    cell: (row) => (
      <span data-latin-nums="true">{formatPersianDate(row.createdAt)}</span>
    ),
    card: { role: "field", label: "ایجاد" },
  },
];

export function UserTable({ items }: Props) {
  if (items.length === 0) {
    return (
      <Alert tone="info" title="کاربری نیست">
        با این فیلتر موردی یافت نشد.
      </Alert>
    );
  }

  return (
    <ResponsiveTable
      items={items}
      getRowKey={(row) => row.id}
      getRowHref={(row) => `/admin/users/${row.id}`}
      columns={columns}
      tableClassName="w-full text-sm"
      minWidthClassName="min-w-[780px]"
    />
  );
}
