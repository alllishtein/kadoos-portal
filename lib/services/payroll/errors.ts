export class PayrollServiceError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "FORBIDDEN"
      | "NOT_FOUND"
      | "VALIDATION"
      | "UNAUTHORIZED"
      | "CONFLICT",
  ) {
    super(message);
    this.name = "PayrollServiceError";
  }
}
