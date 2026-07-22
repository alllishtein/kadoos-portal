import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { PIPELINE_STATUSES } from "@/lib/constants/recruitment-review";
import { RecruitmentReviewError } from "./errors";
import { assertReviewAdmin } from "./permissions";

export type RecruitmentCounters = {
  byStatus: Record<string, number>;
  myReviews: number;
  unassigned: number;
  /** SUBMITTED count — "new" */
  newSubmissions: number;
};

export async function getRecruitmentCounters(
  actor: Actor,
): Promise<RecruitmentCounters> {
  await assertReviewAdmin(actor);

  const [grouped, myReviews, unassigned] = await Promise.all([
    prisma.cooperationSubmission.groupBy({
      by: ["status"],
      where: { status: { not: "DRAFT" } },
      _count: { _all: true },
    }),
    prisma.cooperationSubmission.count({
      where: {
        assignedReviewerId: actor.id,
        status: { notIn: ["DRAFT", "ARCHIVED"] },
      },
    }),
    prisma.cooperationSubmission.count({
      where: {
        assignedReviewerId: null,
        status: { in: ["SUBMITTED", "UNDER_REVIEW", "INTERVIEW"] },
      },
    }),
  ]);

  const byStatus: Record<string, number> = {};
  for (const status of PIPELINE_STATUSES) {
    byStatus[status] = 0;
  }
  for (const row of grouped) {
    byStatus[row.status] = row._count._all;
  }

  return {
    byStatus,
    myReviews,
    unassigned,
    newSubmissions: byStatus.SUBMITTED ?? 0,
  };
}

export async function getCountersOrThrow(actor: Actor) {
  try {
    return await getRecruitmentCounters(actor);
  } catch (error) {
    if (error instanceof RecruitmentReviewError) throw error;
    throw error;
  }
}
