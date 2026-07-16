export class FinancialServiceError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "FORBIDDEN"
      | "NOT_FOUND"
      | "VALIDATION"
      | "VOIDED"
      | "UNAUTHORIZED",
  ) {
    super(message);
    this.name = "FinancialServiceError";
  }
}
