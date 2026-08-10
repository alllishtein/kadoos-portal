import Link from "next/link";

import { REVIEW_STATUS_LABELS_FA } from "@/lib/constants/recruitment-review";
import type { RecruitmentCounters } from "@/lib/services/recruitment/review/counters";
import { cn } from "@/lib/utils/cn";

type Props = {
  counters: RecruitmentCounters;
};

const STATUS_TONE: Record<
  "SUBMITTED" | "UNDER_REVIEW" | "INTERVIEW" | "APPROVED" | "REJECTED",
  string
> = {
  SUBMITTED: "border-s-line hover:bg-line/[0.08]",
  UNDER_REVIEW: "border-s-blueprint hover:bg-blueprint/[0.05]",
  INTERVIEW: "border-s-ink/30 hover:bg-paper-dim/50",
  APPROVED: "border-s-line hover:bg-line/[0.10]",
  REJECTED: "border-s-signal hover:bg-signal/[0.06]",
};

export function PipelineCounters({ counters }: Props) {
  const chips = [
    { key: "SUBMITTED", label: "جدید", href: "/admin/recruitment?status=SUBMITTED" },
    { key: "UNDER_REVIEW", label: "بررسی", href: "/admin/recruitment?status=UNDER_REVIEW" },
    { key: "INTERVIEW", label: "مصاحبه", href: "/admin/recruitment?status=INTERVIEW" },
    { key: "APPROVED", label: "تأیید", href: "/admin/recruitment?status=APPROVED" },
    { key: "REJECTED", label: "رد", href: "/admin/recruitment?status=REJECTED" },
  ] as const;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={chip.href}
          className={cn(
            "border border-ink/12 border-s-[3px] bg-paper p-3 transition-colors",
            "motion-reduce:transition-none",
            STATUS_TONE[chip.key],
          )}
        >
          <p
            className="font-mono text-[10px] text-ink-soft"
            data-latin-nums="true"
          >
            {REVIEW_STATUS_LABELS_FA[chip.key]}
          </p>
          <p className="mt-1 text-xl font-semibold tracking-tight" data-latin-nums="true">
            {counters.byStatus[chip.key] ?? 0}
          </p>
          <p className="text-xs text-ink-soft">{chip.label}</p>
        </Link>
      ))}
      <div className="border border-ink/12 border-s-[3px] border-s-blueprint bg-blueprint/[0.04] p-3">
        <p className="font-mono text-[10px] text-ink-soft">MY</p>
        <p className="mt-1 text-xl font-semibold tracking-tight" data-latin-nums="true">
          {counters.myReviews}
        </p>
        <p className="text-xs text-ink-soft">بررسی‌های من</p>
      </div>
      <div className="border border-ink/12 border-s-[3px] border-s-signal/70 bg-signal/[0.05] p-3">
        <p className="font-mono text-[10px] text-ink-soft">UNASSIG</p>
        <p className="mt-1 text-xl font-semibold tracking-tight text-signal" data-latin-nums="true">
          {counters.unassigned}
        </p>
        <p className="text-xs text-ink-soft">بدون ارجاع</p>
      </div>
    </div>
  );
}
