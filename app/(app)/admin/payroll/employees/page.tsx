import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listEmployees } from "@/lib/services/payroll/employees";
import {
  hasPayrollAdminAccess,
  canManageEmployees,
} from "@/lib/services/payroll/permissions";

export const metadata: Metadata = { title: "کارمندان حقوق" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function PayrollEmployeesPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasPayrollAdminAccess(actor))) redirect("/dashboard");

  const params = await searchParams;
  const list = await listEmployees(actor, {
    page: params.page,
    pageSize: params.pageSize,
    q: params.q,
    isPayrollActive: params.isPayrollActive,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="PAYROLL"
          title="کارمندان"
          dwgNo="PAY-01"
          description={`${list.total} پروفایل`}
          className="border-b-0 pb-0"
        />
        <div className="flex gap-2">
          <Link
            href="/admin/payroll"
            className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
          >
            بازگشت
          </Link>
          {canManageEmployees(user.role) ? (
            <Link
              href="/admin/payroll/employees/new"
              className="border border-blueprint bg-blueprint px-3 py-2 text-sm text-paper"
            >
              پروفایل جدید
            </Link>
          ) : null}
        </div>
      </div>

      <div className="overflow-x-auto border border-ink/15">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-ink/15 bg-paper-dim">
            <tr>
              <th className="px-3 py-2 text-start font-medium">شماره</th>
              <th className="px-3 py-2 text-start font-medium">نام</th>
              <th className="px-3 py-2 text-start font-medium">موبایل</th>
              <th className="px-3 py-2 text-start font-medium">دپارتمان</th>
              <th className="px-3 py-2 text-start font-medium">فعال</th>
            </tr>
          </thead>
          <tbody>
            {list.items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-ink-soft">
                  کارمندی ثبت نشده است.
                </td>
              </tr>
            ) : (
              list.items.map((row) => (
                <tr key={row.id} className="border-b border-ink/10">
                  <td className="px-3 py-2">
                    <Link
                      href={`/admin/payroll/employees/${row.id}`}
                      className="text-blueprint hover:underline"
                    >
                      {row.employeeNumber}
                    </Link>
                  </td>
                  <td className="px-3 py-2">{row.user.name ?? "—"}</td>
                  <td className="px-3 py-2 font-mono" data-latin-nums="true">
                    {row.user.mobile}
                  </td>
                  <td className="px-3 py-2">
                    {row.department?.nameFa ?? "—"}
                  </td>
                  <td className="px-3 py-2">
                    {row.isPayrollActive ? "بله" : "خیر"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
