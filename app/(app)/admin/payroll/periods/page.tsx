import type { PayrollRunStatus } from "@prisma/client";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PeriodPanel } from "@/components/payroll/period-panel";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { listPeriods } from "@/lib/services/payroll/periods";
import {
  hasPayrollAdminAccess,
  canManagePeriods,
} from "@/lib/services/payroll/permissions";
import { listPayrollRuns } from "@/lib/services/payroll/runs/queries";

export const metadata: Metadata = { title: "دوره‌های حقوق" };

export default async function PayrollPeriodsPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasPayrollAdminAccess(actor))) redirect("/dashboard");

  const [list, runs] = await Promise.all([
    listPeriods(actor, { page: 1, pageSize: 50 }),
    listPayrollRuns(actor, { page: 1, pageSize: 100 }),
  ]);

  const runsByPeriodId: Record<
    string,
    { id: string; runNumber: string; status: PayrollRunStatus }
  > = {};
  for (const run of runs.items) {
    runsByPeriodId[run.periodId] = {
      id: run.id,
      runNumber: run.runNumber,
      status: run.status,
    };
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="PAYROLL"
          title="دوره‌های حقوق"
          dwgNo="PAY-02"
          description={`${list.total} دوره · کلید سال/ماه شمسی`}
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/payroll"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          بازگشت
        </Link>
      </div>
      <PeriodPanel
        periods={list.items}
        canManage={canManagePeriods(user.role)}
        runsByPeriodId={runsByPeriodId}
      />
    </div>
  );
}
