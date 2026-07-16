import type { CooperationSubmissionStatus } from "@prisma/client";

import { RecruitmentReviewError } from "./errors";

export const ALLOWED_REVIEW_TRANSITIONS: Record<
  CooperationSubmissionStatus,
  CooperationSubmissionStatus[]
> = {
  DRAFT: [],
  SUBMITTED: ["UNDER_REVIEW"],
  UNDER_REVIEW: ["INTERVIEW", "APPROVED", "REJECTED"],
  INTERVIEW: ["APPROVED", "REJECTED"],
  APPROVED: ["ARCHIVED"],
  REJECTED: ["ARCHIVED"],
  ARCHIVED: [],
};

export function assertReviewTransition(
  from: CooperationSubmissionStatus,
  to: CooperationSubmissionStatus,
): void {
  if (from === to) {
    throw new RecruitmentReviewError("Status unchanged", "LIFECYCLE");
  }
  if (!ALLOWED_REVIEW_TRANSITIONS[from].includes(to)) {
    throw new RecruitmentReviewError(
      `Cannot transition from ${from} to ${to}`,
      "LIFECYCLE",
    );
  }
}
