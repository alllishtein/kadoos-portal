"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { assignReviewerAction } from "@/lib/actions/recruitment-review";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type Reviewer = { id: string; name: string | null; mobile: string };

type Props = {
  submissionId: string;
  currentReviewerId: string | null;
  reviewers: Reviewer[];
  readOnly: boolean;
};

export function ReviewerAssignForm({
  submissionId,
  currentReviewerId,
  reviewers,
  readOnly,
}: Props) {
  const router = useRouter();
  const [value, setValue] = useState(currentReviewerId ?? "");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  if (readOnly) {
    const current = reviewers.find((r) => r.id === currentReviewerId);
    return (
      <p className="text-sm text-ink-soft">
        بررسی‌کننده: {current?.name ?? current?.mobile ?? "—"}
      </p>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(undefined);
    try {
      const result = await assignReviewerAction(
        submissionId,
        value === "" ? null : value,
      );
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
        value={value}
        onChange={(e) => setValue(e.target.value)}
      >
        <option value="">بدون ارجاع</option>
        {reviewers.map((r) => (
          <option key={r.id} value={r.id}>
            {r.name ?? r.mobile}
          </option>
        ))}
      </select>
      <Button type="submit" loading={loading} variant="secondary" className="self-start">
        ذخیره ارجاع
      </Button>
    </form>
  );
}
