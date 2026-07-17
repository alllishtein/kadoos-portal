import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { PayslipDownloadButton } from "@/components/payroll/self-service/payslip-download-button";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { PAYROLL_LINE_ITEM_KIND_LABELS_FA } from "@/lib/constants/payroll";
import { getMyPayrollLine } from "@/lib/services/payroll/employee/queries";
import { PayrollServiceError } from "@/lib/services/payroll/errors";

export const metadata: Metadata = { title: "جزئیات فیش حقوقی" };

type PageProps = {
  params: Promise<{ lineId: string }>;
};

function formatAmount(value: string) {
  return new Intl.NumberFormat("fa-IR").format(Number(value));
}

export default async function EmployeePayrollDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  const { lineId } = await params;

  let line;
  try {
    line = await getMyPayrollLine(
      { id: user.id, role: user.role },
      lineId,
      { source: "PAGE" },
    );
  } catch (error) {
    if (error instanceof PayrollServiceError) {
      if (error.code === "FORBIDDEN") redirect("/dashboard");
      if (error.code === "NOT_FOUND" || error.code === "VALIDATION") notFound();
    }
    throw error;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="PAYSLIP"
          title={`فیش حقوقی ${line.run.period.label}`}
          dwgNo="PAY-SELF-02"
          description={`${line.employeeName ?? "کارمند"} · ${line.employeeNumber}`}
          className="border-b-0 pb-0"
        />
        <div className="flex flex-wrap gap-2">
          <PayslipDownloadButton lineId={line.id} />
          <Link
            href="/payroll"
            className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
          >
            بازگشت به سوابق
          </Link>
        </div>
      </div>

      <dl className="grid gap-px border border-ink/20 bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["دوره", line.run.period.label],
          ["شماره اجرا", line.run.runNumber],
          ["شماره پرسنلی", line.employeeNumber],
          ["وضعیت", "پرداخت‌شده"],
        ].map(([label, value]) => (
          <div key={label} className="bg-paper p-3">
            <dt className="text-xs text-ink-soft">{label}</dt>
            <dd className="mt-1 text-sm font-medium" data-latin-nums="true">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="overflow-x-auto border border-ink/20">
        <table className="w-full min-w-[620px] text-sm">
          <thead className="bg-paper-dim text-ink-soft">
            <tr>
              <th className="px-3 py-2 text-start font-medium">شرح</th>
              <th className="px-3 py-2 text-start font-medium">نوع</th>
              <th className="px-3 py-2 text-start font-medium">مبلغ</th>
            </tr>
          </thead>
          <tbody>
            {line.items.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-3 py-6 text-center text-ink-soft">
                  ریزآیتمی ثبت نشده است.
                </td>
              </tr>
            ) : (
              line.items.map((item) => (
                <tr key={item.id} className="border-t border-ink/10">
                  <td className="px-3 py-2">{item.label}</td>
                  <td className="px-3 py-2">
                    {PAYROLL_LINE_ITEM_KIND_LABELS_FA[item.kind]}
                  </td>
                  <td className="px-3 py-2" data-latin-nums="true">
                    {formatAmount(item.amount)} {line.currency}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <dl className="grid gap-px border border-ink/20 bg-ink/10 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["حقوق پایه", line.baseSalary],
          ["جمع ناخالص", line.grossAmount],
          ["جمع کسورات", line.deductionsTotal],
          ["بازپرداخت مساعده", line.advanceRecoveryTotal],
          ["خالص پرداختی", line.netAmount],
        ].map(([label, value]) => (
          <div key={label} className="bg-paper p-3">
            <dt className="text-xs text-ink-soft">{label}</dt>
            <dd className="mt-1 font-medium" data-latin-nums="true">
              {formatAmount(value)} {line.currency}
            </dd>
          </div>
        ))}
      </dl>

      {line.payslipArtifact ? (
        <div className="border border-ink/20 p-3 text-sm">
          <p className="font-medium">فایل فیش در حافظه خصوصی آماده است</p>
          <p className="mt-1 text-ink-soft">
            {line.payslipArtifact.fileName} ·{" "}
            <span data-latin-nums="true">
              {line.payslipArtifact.sizeBytes.toLocaleString("fa-IR")} بایت
            </span>
          </p>
        </div>
      ) : (
        <p className="text-sm text-ink-soft">
          فایل PDF در اولین دانلود ساخته و ذخیره می‌شود.
        </p>
      )}

      {line.notes ? (
        <div className="border border-ink/20 p-3 text-sm">
          <p className="text-xs text-ink-soft">یادداشت فیش</p>
          <p className="mt-1 whitespace-pre-wrap">{line.notes}</p>
        </div>
      ) : null}
    </div>
  );
}
