import Link from "next/link";

import { REVIEW_STATUS_LABELS_FA } from "@/lib/constants/recruitment-review";
import type { RecruitmentCounters } from "@/lib/services/recruitment/review/counters";

type Props = {
  counters: RecruitmentCounters;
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
    <div className="grid grid-cols-2 gap-0 border border-ink/20 sm:grid-cols-4 lg:grid-cols-7">
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={chip.href}
          className="border-b border-e border-ink/10 p-3 hover:bg-paper-dim/50"
        >
          <p className="font-mono text-[10px] text-ink-soft" data-latin-nums="true">
            {REVIEW_STATUS_LABELS_FA[chip.key]}
          </p>
          <p className="mt-1 text-xl font-semibold" data-latin-nums="true">
            {counters.byStatus[chip.key] ?? 0}
          </p>
          <p className="text-xs text-ink-soft">{chip.label}</p>
        </Link>
      ))}
      <div className="border-b border-e border-ink/10 p-3">
        <p className="font-mono text-[10px] text-ink-soft">MY</p>
        <p className="mt-1 text-xl font-semibold" data-latin-nums="true">
          {counters.myReviews}
        </p>
        <p className="text-xs text-ink-soft">بررسی‌های من</p>
      </div>
      <div className="border-b border-ink/10 p-3">
        <p className="font-mono text-[10px] text-ink-soft">UNASSIG</p>
        <p className="mt-1 text-xl font-semibold" data-latin-nums="true">
          {counters.unassigned}
        </p>
        <p className="text-xs text-ink-soft">بدون ارجاع</p>
      </div>
    </div>
  );
}
