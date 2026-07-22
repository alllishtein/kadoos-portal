import Link from "next/link";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

type DepartmentRow = {
  id: string;
  slug: string;
  nameFa: string;
  isActive: boolean;
  manager: {
    id: string;
    name: string | null;
    mobile: string;
  } | null;
  _count: {
    operators: number;
    tickets: number;
    employeeProfiles: number;
  };
};

type Props = { departments: DepartmentRow[] };

export function DepartmentTable({ departments }: Props) {
  if (departments.length === 0) {
    return <Alert tone="info">دپارتمانی تعریف نشده است.</Alert>;
  }

  return (
    <div className="overflow-x-auto border border-ink/20">
      <table className="w-full min-w-[820px] text-sm">
        <thead>
          <tr className="border-b border-ink/20 bg-paper-dim/70">
            <th className="px-3 py-2 text-start font-normal">نام</th>
            <th className="px-3 py-2 text-start font-normal">شناسه</th>
            <th className="px-3 py-2 text-start font-normal">مدیر</th>
            <th className="px-3 py-2 text-start font-normal">اپراتورها</th>
            <th className="px-3 py-2 text-start font-normal">تیکت‌ها</th>
            <th className="px-3 py-2 text-start font-normal">وضعیت</th>
          </tr>
        </thead>
        <tbody>
          {departments.map((department) => (
            <tr
              key={department.id}
              className="border-b border-ink/10 last:border-b-0 hover:bg-paper-dim/40"
            >
              <td className="px-3 py-2">
                <Link
                  href={`/admin/organizations/departments/${department.id}`}
                  className="underline-offset-2 hover:underline"
                >
                  {department.nameFa}
                </Link>
              </td>
              <td
                className="px-3 py-2 font-mono text-xs"
                data-latin-nums="true"
              >
                {department.slug}
              </td>
              <td className="px-3 py-2 text-ink-soft">
                {department.manager
                  ? (department.manager.name ?? department.manager.mobile)
                  : "—"}
              </td>
              <td
                className="px-3 py-2 font-mono text-xs"
                data-latin-nums="true"
              >
                {department._count.operators}
              </td>
              <td
                className="px-3 py-2 font-mono text-xs"
                data-latin-nums="true"
              >
                {department._count.tickets}
              </td>
              <td className="px-3 py-2">
                <Badge>{department.isActive ? "فعال" : "غیرفعال"}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
