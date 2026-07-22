import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { getOperationsSummary } from "@/lib/services/operations/reports/summary";
import {
  hasSiteVisitAccess,
  hasMissionAccess,
} from "@/lib/services/operations/permissions";

export const metadata: Metadata = { title: "گزارش‌های عملیات" };

export default async function OperationsReportsPage() {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasMissionAccess(actor)) && !(await hasSiteVisitAccess(actor))) {
    redirect("/dashboard");
  }
  const summary = await getOperationsSummary(
    actor,
    {},
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="OPERATIONS REPORTS"
          title="گزارش‌های عملیات"
          dwgNo="OPS-P5-02"
          description="خلاصه مأموریت‌ها، بازدیدها و بار کاری بازرسان"
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/operations/calendar"
          className="border border-ink/25 px-3 py-2 text-sm"
        >
          تقویم عملیات
        </Link>
      </div>

      <div className="grid border border-ink/20 md:grid-cols-2">
        <Link
          href="/admin/operations/reports/summary"
          className="border-b border-ink/20 p-5 hover:bg-paper-dim/40 md:border-b-0 md:border-e"
        >
          <p className="font-mono text-[10px] text-line">OPS-RPT-01</p>
          <h2 className="mt-1 font-bold">خلاصه عملیات</h2>
          <p className="mt-2 text-sm text-ink-soft">
            {summary.missions.total} مأموریت · {summary.siteVisits.total} بازدید
          </p>
        </Link>
        <Link
          href="/admin/operations/reports/overdue"
          className="p-5 hover:bg-paper-dim/40"
        >
          <p className="font-mono text-[10px] text-line">OPS-RPT-02</p>
          <h2 className="mt-1 font-bold">مأموریت‌های معوق</h2>
          <p className="mt-2 text-sm text-ink-soft">
            پیگیری مأموریت‌های برنامه‌ریزی‌شده و در حال انجام
          </p>
        </Link>
      </div>
    </div>
  );
}
