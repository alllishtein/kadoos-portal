"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CooperationSubmissionStatus } from "@prisma/client";

import { changeStatusAction } from "@/lib/actions/recruitment-review";
import { ALLOWED_REVIEW_TRANSITIONS } from "@/lib/services/recruitment/review/lifecycle";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { COOPERATION_STATUS_LABELS_FA } from "@/lib/constants/cooperation";

type Props = {
  submissionId: string;
  currentStatus: CooperationSubmissionStatus;
  canChange: boolean;
  readOnly: boolean;
};

export function ReviewStatusForm({
  submissionId,
  currentStatus,
  canChange,
  readOnly,
}: Props) {
  const router = useRouter();
  const options = ALLOWED_REVIEW_TRANSITIONS[currentStatus];
  const [status, setStatus] = useState<CooperationSubmissionStatus | "">(
    options[0] ?? "",
  );
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  if (readOnly || !canChange) {
    return (
      <p className="text-sm text-ink-soft">
        وضعیت: {COOPERATION_STATUS_LABELS_FA[currentStatus]}
        {!canChange && !readOnly
          ? " — فقط بررسی‌کننده ارجاع‌شده یا مدیر ارشد می‌تواند تغییر دهد."
          : null}
      </p>
    );
  }

  if (options.length === 0) {
    return (
      <p className="text-sm text-ink-soft">
        وضعیت نهایی: {COOPERATION_STATUS_LABELS_FA[currentStatus]}
      </p>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!status) return;
    setLoading(true);
    setError(undefined);
    try {
      const result = await changeStatusAction(submissionId, status);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      {error ? <Alert tone="error">{error}</Alert> : null}
      <select
        className="h-11 border border-ink/25 bg-paper px-3 text-sm"
        value={status}
        onChange={(e) => setStatus(e.target.value as CooperationSubmissionStatus)}
      >
        {options.map((s) => (
          <option key={s} value={s}>
            {COOPERATION_STATUS_LABELS_FA[s]}
          </option>
        ))}
      </select>
      <Button type="submit" loading={loading} variant="secondary" className="self-start">
        اعمال وضعیت
      </Button>
    </form>
  );
}
