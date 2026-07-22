export class RbacServiceError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "FORBIDDEN"
      | "NOT_FOUND"
      | "VALIDATION"
      | "CONFLICT",
  ) {
    super(message);
    this.name = "RbacServiceError";
  }
}
