"use client";

import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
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
    <Dialog
      open={open}
      onClose={onClose}
      closeOnDismiss={!loading}
      titleId={titleId}
      title={title}
      description={description}
      footer={
        <>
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
        </>
      }
    >
      <div>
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
    </Dialog>
  );
}
