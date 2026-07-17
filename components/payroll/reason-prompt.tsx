"use client";

import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type Props = {
  open: boolean;
  title: string;
  description?: string;
  reasonRequired: boolean;
  reasonLabel?: string;
  confirmLabel: string;
  confirmVariant?: "primary" | "danger";
  loading?: boolean;
  onClose: () => void;
  onConfirm: (reason: string | null) => void;
};

/** Remount via `key` when reopening so reason state starts clean. */
export function ReasonPrompt({
  open,
  title,
  description,
  reasonRequired,
  reasonLabel = "دلیل",
  confirmLabel,
  confirmVariant = "primary",
  loading = false,
  onClose,
  onConfirm,
}: Props) {
  const [reason, setReason] = useState("");
  const [localError, setLocalError] = useState<string>();
  const titleId = useId();
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open]);

  if (!open) return null;

  function submit() {
    const trimmed = reason.trim();
    if (reasonRequired && !trimmed) {
      setLocalError("وارد کردن دلیل الزامی است.");
      return;
    }
    setLocalError(undefined);
    onConfirm(trimmed || null);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      role="presentation"
      onClick={() => {
        if (!loading) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-md border border-ink/20 bg-paper p-4 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id={titleId} className="text-base font-bold text-ink">
          {title}
        </h3>
        {description ? (
          <p className="mt-1 text-sm text-ink-soft">{description}</p>
        ) : null}

        <div className="mt-4">
          <Label htmlFor="payroll-reason">
            {reasonLabel}
            {reasonRequired ? " *" : " (اختیاری)"}
          </Label>
          <textarea
            id="payroll-reason"
            ref={inputRef}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={4}
            disabled={loading}
            className="mt-1 w-full border border-ink/25 bg-paper px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-line"
            maxLength={2000}
          />
          {localError ? (
            <p className="mt-1 text-xs text-signal">{localError}</p>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            disabled={loading}
            onClick={onClose}
          >
            انصراف
          </Button>
          <Button
            type="button"
            variant={confirmVariant}
            loading={loading}
            onClick={submit}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
