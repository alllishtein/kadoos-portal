import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { SectionHeader } from "@/components/ui/section-header";
import { PIPELINE_STATUSES, REVIEW_STATUS_LABELS_FA } from "@/lib/constants/recruitment-review";
import { DISCIPLINE_LABELS_FA } from "@/lib/constants/recruitment";
import { requireAuth } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { canAccessAdminRecruitment } from "@/lib/services/recruitment/queries";

export const metadata: Metadata = {
  title: "پایپ‌لاین جذب",
};

export default async function RecruitmentPipelinePage() {
  const user = await requireAuth();
  if (!canAccessAdminRecruitment(user.role)) {
    redirect("/dashboard");
  }

  const items = await prisma.cooperationSubmission.findMany({
    where: { status: { in: PIPELINE_STATUSES } },
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      id: true,
      fullName: true,
      status: true,
      discipline: true,
      assignedReviewerId: true,
      assignedReviewer: { select: { name: true, mobile: true } },
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="PIPELINE"
          title="پایپ‌لاین جذب"
          dwgNo="REC-03"
          description="گروه‌بندی بر اساس وضعیت بررسی"
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/recruitment"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          فهرست فیلترپذیر
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {PIPELINE_STATUSES.map((status) => {
          const column = items.filter((i) => i.status === status);
          return (
            <section key={status} className="border border-ink/20 bg-paper">
              <header className="border-b border-ink/15 px-3 py-2">
                <p className="font-mono text-[10px] text-ink-soft" data-latin-nums="true">
                  {status}
                </p>
                <p className="text-sm font-semibold">
                  {REVIEW_STATUS_LABELS_FA[status]}{" "}
                  <span className="text-ink-soft" data-latin-nums="true">
                    ({column.length})
                  </span>
                </p>
              </header>
              <ul className="flex max-h-[28rem] flex-col gap-2 overflow-y-auto p-2">
                {column.length === 0 ? (
                  <li className="px-2 py-3 text-xs text-ink-soft">خالی</li>
                ) : (
                  column.map((row) => (
                    <li key={row.id}>
                      <Link
                        href={`/admin/recruitment/${row.id}`}
                        className="block border border-ink/10 px-2 py-2 text-sm hover:bg-paper-dim/60"
                      >
                        <p className="font-medium">{row.fullName}</p>
                        <p className="text-xs text-ink-soft">
                          {DISCIPLINE_LABELS_FA[row.discipline]}
                        </p>
                        <p className="mt-1 text-[10px] text-ink-soft">
                          {row.assignedReviewer?.name ??
                            row.assignedReviewer?.mobile ??
                            "بدون ارجاع"}
                        </p>
                      </Link>
                    </li>
                  ))
                )}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
