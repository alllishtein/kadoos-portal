export class TicketServiceError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "FORBIDDEN"
      | "NOT_FOUND"
      | "VALIDATION"
      | "DEPARTMENT_NOT_FOUND"
      | "INVALID_ASSIGNEE"
      | "LIFECYCLE",
  ) {
    super(message);
    this.name = "TicketServiceError";
  }
}
