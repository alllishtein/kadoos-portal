"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ReasonPrompt } from "@/components/payroll/reason-prompt";
import { RunStatusBadge } from "@/components/payroll/run-status-badge";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  approvePayrollRunAction,
  generatePayrollRunAction,
  lockPayrollRunAction,
  regeneratePayrollRunAction,
  rejectPayrollRunAction,
  reopenPayrollRunAction,
  resetPayrollRunToDraftAction,
  submitPayrollRunForReviewAction,
  voidPayrollRunAction,
} from "@/lib/actions/payroll";
import type { PayrollRunStatus } from "@prisma/client";

type WorkflowFlags = {
  canSubmit: boolean;
  canApprove: boolean;
  canReject: boolean;
  canLock: boolean;
  canVoid: boolean;
  canReopen: boolean;
};

type Props = {
  run: {
    id: string;
    runNumber: string;
    status: PayrollRunStatus;
    currency: string;
    employeeCount: number;
    grossTotal: unknown;
    deductionTotal: unknown;
    advanceTotal: unknown;
    netTotal: unknown;
    generatedAt: string | Date | null;
    rejectionReason: string | null;
    voidReason: string | null;
    period: {
      label: string;
      year: number;
      month: number;
      status: string;
    };
  };
  canManage: boolean;
  workflow: WorkflowFlags;
  skippedCount?: number;
};

function money(v: unknown) {
  return Number(v).toLocaleString("fa-IR");
}

export function RunHeader({
  run,
  canManage,
  workflow,
  skippedCount = 0,
}: Props) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [loading, setLoading] = useState<string>();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [voidOpen, setVoidOpen] = useState(false);

  async function runAction(
    key: string,
    fn: () => Promise<{ ok: boolean; message?: string }>,
    opts?: { confirmMessage?: string; successMessage?: string },
  ): Promise<boolean> {
    if (opts?.confirmMessage && !window.confirm(opts.confirmMessage)) {
      return false;
    }
    setLoading(key);
    setError(undefined);
    setSuccess(undefined);
    const result = await fn();
    setLoading(undefined);
    if (!result.ok) {
      setError(result.message ?? "خطا");
      return false;
    }
    setSuccess(opts?.successMessage ?? "انجام شد.");
    router.refresh();
    return true;
  }

  const busy = Boolean(loading);
  const hasAnyWorkflow =
    workflow.canSubmit ||
    workflow.canApprove ||
    workflow.canReject ||
    workflow.canLock ||
    workflow.canVoid ||
    workflow.canReopen;
  const showActions = canManage || hasAnyWorkflow;

  return (
    <div className="flex flex-col gap-4 border border-ink/15 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-line" data-latin-nums="true">
            {run.runNumber}
          </p>
          <h2 className="text-lg font-bold text-ink">{run.period.label}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
            <RunStatusBadge status={run.status} />
            <span>
              سال/ماه شمسی{" "}
              <span className="font-mono" data-latin-nums="true">
                {run.period.year}/{String(run.period.month).padStart(2, "0")}
              </span>
            </span>
          </div>
        </div>

        {showActions ? (
          <div className="flex flex-wrap gap-2">
            {canManage && run.status === "DRAFT" ? (
              <>
                <Button
                  type="button"
                  loading={loading === "generate"}
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      "generate",
                      () => generatePayrollRunAction(run.id),
                      { successMessage: "حقوق تولید شد." },
                    )
                  }
                >
                  تولید حقوق
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  loading={loading === "regenerate"}
                  disabled={busy}
                  onClick={() =>
                    runAction(
                      "regenerate",
                      () => regeneratePayrollRunAction(run.id),
                      {
                        confirmMessage:
                          "بازتولید همه ردیف‌ها را جایگزین می‌کند و تعدیل‌های دستی از بین می‌رود. ادامه؟",
                        successMessage: "بازتولید انجام شد.",
                      },
                    )
                  }
                >
                  بازتولید
                </Button>
              </>
            ) : null}

            {canManage && run.status === "GENERATED" ? (
              <Button
                type="button"
                variant="ghost"
                loading={loading === "reset"}
                disabled={busy}
                onClick={() =>
                  runAction(
                    "reset",
                    () => resetPayrollRunToDraftAction(run.id),
                    {
                      confirmMessage:
                        "بازگشت به پیش‌نویس همه ردیف‌ها را حذف می‌کند. ادامه؟",
                      successMessage: "به پیش‌نویس بازگشت.",
                    },
                  )
                }
              >
                بازگشت به پیش‌نویس
              </Button>
            ) : null}

            {workflow.canSubmit ? (
              <Button
                type="button"
                loading={loading === "submit"}
                disabled={busy}
                onClick={() =>
                  runAction(
                    "submit",
                    () => submitPayrollRunForReviewAction(run.id),
                    { successMessage: "برای بررسی ارسال شد." },
                  )
                }
              >
                ارسال برای بررسی
              </Button>
            ) : null}

            {workflow.canApprove ? (
              <Button
                type="button"
                loading={loading === "approve"}
                disabled={busy}
                onClick={() =>
                  runAction(
                    "approve",
                    () => approvePayrollRunAction(run.id),
                    { successMessage: "اجرا تأیید شد." },
                  )
                }
              >
                تأیید
              </Button>
            ) : null}

            {workflow.canReject ? (
              <Button
                type="button"
                variant="secondary"
                disabled={busy}
                onClick={() => setRejectOpen(true)}
              >
                رد
              </Button>
            ) : null}

            {workflow.canLock ? (
              <Button
                type="button"
                loading={loading === "lock"}
                disabled={busy}
                onClick={() =>
                  runAction("lock", () => lockPayrollRunAction(run.id), {
                    confirmMessage:
                      "قفل کردن اجرا ردیف‌ها را برای همیشه در این وضعیت ثابت می‌کند. ادامه؟",
                    successMessage: "اجرا قفل شد.",
                  })
                }
              >
                قفل
              </Button>
            ) : null}

            {workflow.canVoid ? (
              <Button
                type="button"
                variant="danger"
                disabled={busy}
                onClick={() => setVoidOpen(true)}
              >
                ابطال
              </Button>
            ) : null}

            {workflow.canReopen ? (
              <Button
                type="button"
                variant="ghost"
                loading={loading === "reopen"}
                disabled={busy}
                onClick={() =>
                  runAction(
                    "reopen",
                    () => reopenPayrollRunAction(run.id),
                    {
                      confirmMessage:
                        "بازگشایی اجرا را به وضعیت تأییدشده برمی‌گرداند. ادامه؟",
                      successMessage: "اجرا بازگشایی شد.",
                    },
                  )
                }
              >
                بازگشایی
              </Button>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-ink-soft">فقط مشاهده</p>
        )}
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {success ? <Alert tone="success">{success}</Alert> : null}
      {run.rejectionReason ? (
        <Alert tone="info" title="دلیل رد">
          {run.rejectionReason}
        </Alert>
      ) : null}
      {run.status === "VOIDED" && run.voidReason ? (
        <Alert tone="info" title="دلیل ابطال">
          {run.voidReason}
        </Alert>
      ) : null}
      {run.status === "VOIDED" ? (
        <Alert tone="info">این اجرا ابطال شده و فقط قابل مشاهده است.</Alert>
      ) : null}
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

      <ReasonPrompt
        key={rejectOpen ? "reject-open" : "reject-closed"}
        open={rejectOpen}
        title="رد اجرای حقوق"
        description="اجرا به وضعیت تولیدشده بازمی‌گردد تا قابل اصلاح باشد."
        reasonRequired
        reasonLabel="دلیل رد"
        confirmLabel="رد اجرا"
        confirmVariant="danger"
        loading={loading === "reject"}
        onClose={() => {
          if (!busy) setRejectOpen(false);
        }}
        onConfirm={(reason) => {
          void (async () => {
            const ok = await runAction(
              "reject",
              () =>
                rejectPayrollRunAction(run.id, { reason: reason ?? "" }),
              { successMessage: "اجرا رد شد." },
            );
            if (ok) setRejectOpen(false);
          })();
        }}
      />

      <ReasonPrompt
        key={voidOpen ? "void-open" : "void-closed"}
        open={voidOpen}
        title="ابطال اجرای حقوق"
        description="ابطال نهایی است و قابل بازگشت نیست (بدون ثبت سند مالی)."
        reasonRequired={false}
        reasonLabel="دلیل ابطال"
        confirmLabel="ابطال"
        confirmVariant="danger"
        loading={loading === "void"}
        onClose={() => {
          if (!busy) setVoidOpen(false);
        }}
        onConfirm={(reason) => {
          void (async () => {
            const ok = await runAction(
              "void",
              () =>
                voidPayrollRunAction(run.id, reason ? { reason } : {}),
              {
                confirmMessage:
                  "ابطال برگشت‌ناپذیر است. از ابطال این اجرا مطمئن هستید؟",
                successMessage: "اجرا ابطال شد.",
              },
            );
            if (ok) setVoidOpen(false);
          })();
        }}
      />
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
