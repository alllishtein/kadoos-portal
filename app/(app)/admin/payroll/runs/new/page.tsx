import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { NewRunForm } from "@/components/payroll/new-run-form";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listPeriods } from "@/lib/services/payroll/periods";
import {
  hasPayrollAdminAccess,
  canGeneratePayroll,
} from "@/lib/services/payroll/permissions";
import { listPayrollRuns } from "@/lib/services/payroll/runs/queries";

export const metadata: Metadata = { title: "اجرای حقوق جدید" };

export default async function NewPayrollRunPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasPayrollAdminAccess(actor))) redirect("/dashboard");
  if (!canGeneratePayroll(user.role)) redirect("/admin/payroll/runs");

  const [periods, runs] = await Promise.all([
    listPeriods(actor, { page: "1", pageSize: "100", status: "OPEN" }),
    listPayrollRuns(actor, { page: "1", pageSize: "100" }),
  ]);

  const usedPeriodIds = new Set(runs.items.map((r) => r.periodId));
  const available = periods.items
    .filter((p) => !usedPeriodIds.has(p.id))
    .map((p) => ({
      id: p.id,
      label: p.label,
      year: p.year,
      month: p.month,
    }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="PAYROLL"
          title="اجرای حقوق جدید"
          dwgNo="PAY-04-N"
          description="یک پیش‌نویس برای دوره باز (کلید سال/ماه شمسی). تاریخ شروع/پایان معیار واجد شرایط بودن است."
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/payroll/runs"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          بازگشت
        </Link>
      </div>
      <NewRunForm periods={available} />
    </div>
  );
}
