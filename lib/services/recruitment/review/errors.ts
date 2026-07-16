export class RecruitmentReviewError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "FORBIDDEN"
      | "NOT_FOUND"
      | "VALIDATION"
      | "LIFECYCLE"
      | "ARCHIVED"
      | "UNAUTHORIZED",
  ) {
    super(message);
    this.name = "RecruitmentReviewError";
  }
}
