import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { LineDetailPanel } from "@/components/payroll/line-detail-panel";
import { RunEvents } from "@/components/payroll/run-events";
import { RunHeader } from "@/components/payroll/run-header";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  hasPayrollAdminAccess,
} from "@/lib/services/payroll/permissions";
import { getPayrollRun } from "@/lib/services/payroll/runs/queries";
import {
  isPayrollRunLineImmutable,
} from "@/lib/services/payroll/runs/transitions";

export const metadata: Metadata = { title: "جزئیات اجرای حقوق" };

type PageProps = {
  params: Promise<{ id: string }>;
};

function skippedCountFromEvents(
  events: Array<{ type: string; meta: unknown }>,
): number {
  for (let i = events.length - 1; i >= 0; i -= 1) {
    const event = events[i];
    if (event?.type !== "GENERATED") continue;
    const meta = event.meta;
    if (!meta || typeof meta !== "object") return 0;
    const skippedCount = (meta as { skippedCount?: unknown }).skippedCount;
    return typeof skippedCount === "number" ? skippedCount : 0;
  }
  return 0;
}

export default async function PayrollRunDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };
  if (!(await hasPayrollAdminAccess(actor))) redirect("/dashboard");

  const { id } = await params;
  const run = await getPayrollRun(actor, id);
  // Page already gated by payroll.admin — UI mirrors service (collapsed matrix).
  const canManage = true;
  const canAdjust = !isPayrollRunLineImmutable(run.status);
  const skippedCount = skippedCountFromEvents(run.events);

  const workflow = {
    canSubmit: run.status === "GENERATED",
    canApprove: run.status === "IN_REVIEW",
    canReject: run.status === "IN_REVIEW",
    canLock: run.status === "APPROVED",
    canPay: run.status === "LOCKED",
    canVoid: run.status === "LOCKED" || run.status === "PAID",
    canReopen: user.role === "SUPER_ADMIN" && run.status === "LOCKED",
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="PAYROLL"
          title="جزئیات اجرا"
          dwgNo="PAY-04-D"
          description={run.runNumber}
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/payroll/runs"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          فهرست اجراها
        </Link>
      </div>

      <RunHeader
        run={run}
        canManage={canManage}
        workflow={workflow}
        skippedCount={skippedCount}
      />

      <LineDetailPanel
        runId={run.id}
        canAdjust={canAdjust}
        lines={run.lines.map((line) => ({
          id: line.id,
          employeeNumber: line.employeeNumber,
          employeeName: line.employeeName,
          grossAmount: line.grossAmount,
          deductionsTotal: line.deductionsTotal,
          advanceRecoveryTotal: line.advanceRecoveryTotal,
          netAmount: line.netAmount,
          notes: line.notes,
          items: line.items.map((item) => ({
            id: item.id,
            kind: item.kind,
            source: item.source,
            label: item.label,
            amount: item.amount,
            isTaxable: item.isTaxable,
          })),
        }))}
      />

      <RunEvents events={run.events} />
    </div>
  );
}
