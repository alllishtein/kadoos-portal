export class OperationsServiceError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "FORBIDDEN"
      | "NOT_FOUND"
      | "VALIDATION"
      | "CONFLICT"
      | "UNAUTHORIZED",
  ) {
    super(message);
    this.name = "OperationsServiceError";
  }
}
