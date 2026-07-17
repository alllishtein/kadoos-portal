import type { PayrollRunStatus } from "@prisma/client";

import { PAYROLL_RUN_STATUS_LABELS_FA } from "@/lib/constants/payroll";

type Props = {
  summary: {
    employeeCount: number;
    runCount: number;
    grossTotal: string;
    deductionsTotal: string;
    advanceRecoveryTotal: string;
    netTotal: string;
    paymentStatus: string;
  };
};

function amount(value: string) {
  return new Intl.NumberFormat("fa-IR").format(Number(value));
}

export function PayrollSummaryCards({ summary }: Props) {
  const paymentStatus =
    summary.paymentStatus === "NONE"
      ? "بدون داده"
      : summary.paymentStatus === "MIXED"
      ? "ترکیبی"
      : (PAYROLL_RUN_STATUS_LABELS_FA[
          summary.paymentStatus as PayrollRunStatus
        ] ?? summary.paymentStatus);
  const cards = [
    ["تعداد کارمند", summary.employeeCount],
    ["تعداد اجرا", summary.runCount],
    ["جمع ناخالص", amount(summary.grossTotal)],
    ["جمع کسورات", amount(summary.deductionsTotal)],
    ["بازپرداخت مساعده", amount(summary.advanceRecoveryTotal)],
    ["جمع خالص", amount(summary.netTotal)],
    ["وضعیت پرداخت", paymentStatus],
  ];

  return (
    <dl className="grid gap-px border border-ink/20 bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(([label, value]) => (
        <div key={label} className="bg-paper p-3">
          <dt className="text-xs text-ink-soft">{label}</dt>
          <dd className="mt-1 font-medium" data-latin-nums="true">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
