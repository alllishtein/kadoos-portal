import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AdvancePanel } from "@/components/payroll/advance-panel";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listAdvances } from "@/lib/services/payroll/advances";
import { listEmployees } from "@/lib/services/payroll/employees";
import {
  hasPayrollAdminAccess,
  canManageAdvances,
} from "@/lib/services/payroll/permissions";

export const metadata: Metadata = { title: "مساعده‌ها" };

export default async function PayrollAdvancesPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasPayrollAdminAccess(actor))) redirect("/dashboard");

  const [advances, employees] = await Promise.all([
    listAdvances(actor, { page: 1, pageSize: 50 }),
    listEmployees(actor, { page: 1, pageSize: 100, isPayrollActive: "true" }),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="PAYROLL"
          title="مساعده‌ها"
          dwgNo="PAY-03"
          description={`${advances.total} رکورد`}
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/payroll"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          بازگشت
        </Link>
      </div>
      <AdvancePanel
        employees={employees.items.map((e) => ({
          id: e.id,
          employeeNumber: e.employeeNumber,
          user: { name: e.user.name, mobile: e.user.mobile },
        }))}
        advances={advances.items}
        canManage={canManageAdvances(user.role)}
      />
    </div>
  );
}
