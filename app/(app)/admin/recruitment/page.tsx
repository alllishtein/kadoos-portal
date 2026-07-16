import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PipelineCounters } from "@/components/recruitment/admin/pipeline-counters";
import { SubmissionFilters } from "@/components/recruitment/admin/submission-filters";
import { SubmissionTable } from "@/components/recruitment/admin/submission-table";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import {
  canAccessAdminRecruitment,
  listSubmissions,
} from "@/lib/services/recruitment/queries";
import { getRecruitmentCounters } from "@/lib/services/recruitment/review/counters";

export const metadata: Metadata = {
  title: "درخواست‌های همکاری",
};

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function AdminRecruitmentPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  if (!canAccessAdminRecruitment(user.role)) {
    redirect("/dashboard");
  }

  const actor = { id: user.id, role: user.role };
  const params = await searchParams;
  const filters = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v != null && v !== ""),
  );

  const [{ items, total }, counters] = await Promise.all([
    listSubmissions(actor, filters),
    getRecruitmentCounters(actor),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SectionHeader
          eyebrow="RECRUITMENT"
          title="درخواست‌های همکاری"
          dwgNo="REC-01"
          description={`${total} مورد مطابق فیلتر`}
          className="border-b-0 pb-0"
        />
        <Link
          href="/admin/recruitment/pipeline"
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          نمای پایپ‌لاین
        </Link>
      </div>
      <PipelineCounters counters={counters} />
      <SubmissionFilters values={filters} />
      <SubmissionTable items={items} />
    </div>
  );
}
