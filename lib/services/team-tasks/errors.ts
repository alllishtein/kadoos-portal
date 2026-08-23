export type TeamTasksErrorCode =
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION"
  | "CONFLICT"
  | "UNAUTHORIZED";

export class TeamTasksServiceError extends Error {
  readonly code: TeamTasksErrorCode;

  constructor(message: string, code: TeamTasksErrorCode) {
    super(message);
    this.name = "TeamTasksServiceError";
    this.code = code;
  }
}
