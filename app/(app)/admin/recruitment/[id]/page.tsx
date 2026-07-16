import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { SubmissionDetail } from "@/components/recruitment/admin/submission-detail";
import { SectionHeader } from "@/components/ui/section-header";
import { requireAuth } from "@/lib/auth/session";
import { RecruitmentServiceError } from "@/lib/services/recruitment/errors";
import {
  canAccessAdminRecruitment,
  getSubmissionAdmin,
} from "@/lib/services/recruitment/queries";
import { listEligibleReviewers } from "@/lib/services/recruitment/review/reviewer";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return { title: `درخواست ${id.slice(0, 8)}` };
}

export default async function AdminRecruitmentDetailPage({ params }: PageProps) {
  const user = await requireAuth();
  if (!canAccessAdminRecruitment(user.role)) {
    redirect("/dashboard");
  }

  const { id } = await params;
  let submission;
  try {
    submission = await getSubmissionAdmin({ id: user.id, role: user.role }, id);
  } catch (error) {
    if (error instanceof RecruitmentServiceError && error.code === "NOT_FOUND") {
      notFound();
    }
    throw error;
  }

  const reviewers = await listEligibleReviewers();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/admin/recruitment"
          className="text-sm text-ink-soft underline-offset-2 hover:underline"
        >
          ← فهرست درخواست‌ها
        </Link>
        <SectionHeader
          eyebrow="RECRUITMENT DETAIL"
          title={submission.fullName}
          dwgNo="REC-02"
          className="mt-2"
        />
      </div>
      <SubmissionDetail
        actor={{ id: user.id, role: user.role }}
        reviewers={reviewers}
        submission={submission}
      />
    </div>
  );
}
