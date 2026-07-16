export class NotificationServiceError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "FORBIDDEN"
      | "NOT_FOUND"
      | "VALIDATION"
      | "UNAUTHORIZED",
  ) {
    super(message);
    this.name = "NotificationServiceError";
  }
}
