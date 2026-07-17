"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  generatePayrollRunAction,
  regeneratePayrollRunAction,
  resetPayrollRunToDraftAction,
} from "@/lib/actions/payroll";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PAYROLL_RUN_STATUS_LABELS_FA } from "@/lib/constants/payroll";

type Props = {
  run: {
    id: string;
    runNumber: string;
    status: keyof typeof PAYROLL_RUN_STATUS_LABELS_FA;
    currency: string;
    employeeCount: number;
    grossTotal: unknown;
    deductionTotal: unknown;
    advanceTotal: unknown;
    netTotal: unknown;
    generatedAt: string | Date | null;
    period: {
      label: string;
      year: number;
      month: number;
      status: string;
    };
  };
  canManage: boolean;
  skippedCount?: number;
};

function money(v: unknown) {
  return Number(v).toLocaleString("fa-IR");
}

export function RunHeader({ run, canManage, skippedCount = 0 }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState<string>();

  async function runAction(
    key: string,
    fn: () => Promise<{ ok: boolean; message?: string }>,
    confirmMessage?: string,
  ) {
    if (confirmMessage && !window.confirm(confirmMessage)) return;
    setLoading(key);
    setError(undefined);
    const result = await fn();
    setLoading(undefined);
    if (!result.ok) {
      setError(result.message ?? "خطا");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4 border border-ink/15 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-line" data-latin-nums="true">
            {run.runNumber}
          </p>
          <h2 className="text-lg font-bold text-ink">{run.period.label}</h2>
          <p className="text-sm text-ink-soft">
            وضعیت: {PAYROLL_RUN_STATUS_LABELS_FA[run.status]} · سال/ماه شمسی{" "}
            <span className="font-mono" data-latin-nums="true">
              {run.period.year}/{String(run.period.month).padStart(2, "0")}
            </span>
          </p>
        </div>
        {canManage ? (
          <div className="flex flex-wrap gap-2">
            {run.status === "DRAFT" ? (
              <>
                <Button
                  type="button"
                  loading={loading === "generate"}
                  onClick={() =>
                    runAction("generate", () => generatePayrollRunAction(run.id))
                  }
                >
                  تولید حقوق
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  loading={loading === "regenerate"}
                  onClick={() =>
                    runAction(
                      "regenerate",
                      () => regeneratePayrollRunAction(run.id),
                      "بازتولید همه ردیف‌ها را جایگزین می‌کند و تعدیل‌های دستی از بین می‌رود. ادامه؟",
                    )
                  }
                >
                  بازتولید
                </Button>
              </>
            ) : null}
            {run.status === "GENERATED" ? (
              <Button
                type="button"
                variant="ghost"
                loading={loading === "reset"}
                onClick={() =>
                  runAction(
                    "reset",
                    () => resetPayrollRunToDraftAction(run.id),
                    "بازگشت به پیش‌نویس همه ردیف‌ها را حذف می‌کند. ادامه؟",
                  )
                }
              >
                بازگشت به پیش‌نویس
              </Button>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-ink-soft">فقط مشاهده</p>
        )}
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {skippedCount > 0 ? (
        <Alert tone="info">
          در آخرین تولید، {skippedCount.toLocaleString("fa-IR")} کارمند به‌دلیل
          نبود جبران خدمات هم‌پوشان رد شدند (جزئیات در رویدادها).
        </Alert>
      ) : null}

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="تعداد کارمند" value={String(run.employeeCount)} />
        <Stat label="جمع ناخالص" value={money(run.grossTotal)} />
        <Stat label="کسورات" value={money(run.deductionTotal)} />
        <Stat label="خالص قابل پرداخت" value={money(run.netTotal)} />
      </div>
      <p className="text-xs text-ink-soft">
        مساعده کسرشده:{" "}
        <span className="font-mono" data-latin-nums="true">
          {money(run.advanceTotal)}
        </span>{" "}
        {run.currency} ·{" "}
        {run.generatedAt
          ? `تولید: ${new Date(run.generatedAt).toLocaleString("fa-IR")}`
          : "هنوز تولید نشده"}
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-ink/10 bg-paper-dim/40 px-3 py-2">
      <p className="text-[11px] text-ink-soft">{label}</p>
      <p className="font-mono text-sm" data-latin-nums="true">
        {value}
      </p>
    </div>
  );
}
