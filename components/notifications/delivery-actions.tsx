"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  cancelDeliveryAction,
  recoverDeliveriesAction,
  retryDeliveryAction,
} from "@/lib/actions/notifications";

type DetailActionsProps = {
  deliveryId: string;
  status: string;
  channel: string;
  attemptCount: number;
  maxAttempts: number;
};

type RecoverActionsProps = {
  className?: string;
};

export function DeliveryDetailActions({
  deliveryId,
  status,
  channel,
  attemptCount,
  maxAttempts,
}: DetailActionsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canRetry =
    status === "FAILED" &&
    (channel === "SMS" || channel === "EMAIL") &&
    attemptCount < maxAttempts;
  const canCancel = status === "PENDING";

  function run(
    confirmText: string,
    action: () => Promise<{ ok: boolean; message?: string }>,
    successText: string,
  ) {
    if (!window.confirm(confirmText)) return;
    setMessage(null);
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        setError(result.message ?? "خطای سرور.");
        return;
      }
      setMessage(successText);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="secondary"
          loading={pending}
          disabled={!canRetry || pending}
          onClick={() =>
            run(
              "این تحویل ناموفق دوباره در صف ارسال قرار گیرد؟",
              () => retryDeliveryAction(deliveryId),
              "تحویل دوباره در صف قرار گرفت.",
            )
          }
        >
          تلاش مجدد
        </Button>
        <Button
          size="sm"
          variant="danger"
          loading={pending}
          disabled={!canCancel || pending}
          onClick={() =>
            run(
              "این تحویل در صف لغو شود؟ ارسال بعدی برای این ردیف انجام نمی‌شود.",
              () => cancelDeliveryAction(deliveryId),
              "تحویل لغو شد.",
            )
          }
        >
          لغو تحویل
        </Button>
      </div>
      {!canRetry && !canCancel ? (
        <p className="text-xs text-ink-soft">
          برای این وضعیت عملیاتی فعال نیست. SENT و SENDING قابل لغو نیستند و
          تلاش مجدد فقط برای FAILED با ظرفیت باقی‌مانده مجاز است.
        </p>
      ) : null}
      {error ? <Alert tone="error" title="خطا">{error}</Alert> : null}
      {message ? <Alert tone="success" title="انجام شد">{message}</Alert> : null}
    </div>
  );
}

export function DeliveriesRecoverActions({ className }: RecoverActionsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          size="sm"
          variant="secondary"
          loading={pending}
          disabled={pending}
          onClick={() => {
            if (
              !window.confirm(
                "تحویل‌های گیرکرده در وضعیت SENDING بازیابی شوند؟",
              )
            ) {
              return;
            }
            setMessage(null);
            setError(null);
            startTransition(async () => {
              const result = await recoverDeliveriesAction({ channel: "ALL" });
              if (!result.ok) {
                setError(result.message);
                return;
              }
              const data = result.data as {
                recovered: number;
                pending: number;
                failed: number;
              };
              setMessage(
                `بازیابی انجام شد: ${data.recovered} ردیف (${data.pending} در صف، ${data.failed} ناموفق).`,
              );
              router.refresh();
            });
          }}
        >
          بازیابی SENDING گیرکرده
        </Button>
        <p className="text-xs text-ink-soft">
          فقط ردیف‌های کهنه SENDING را مطابق منطق موجود dispatch بازیابی می‌کند.
        </p>
      </div>
      {error ? (
        <Alert tone="error" title="خطا" className="mt-3">
          {error}
        </Alert>
      ) : null}
      {message ? (
        <Alert tone="success" title="انجام شد" className="mt-3">
          {message}
        </Alert>
      ) : null}
    </div>
  );
}
