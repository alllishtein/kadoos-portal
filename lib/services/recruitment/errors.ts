export class RecruitmentServiceError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "FORBIDDEN"
      | "NOT_FOUND"
      | "VALIDATION"
      | "IMMUTABLE"
      | "DRAFT_EXISTS"
      | "FILE_LIMIT"
      | "FILE_TYPE"
      | "UNAUTHORIZED",
  ) {
    super(message);
    this.name = "RecruitmentServiceError";
  }
}
