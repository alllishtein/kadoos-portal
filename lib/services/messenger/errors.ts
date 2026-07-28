export class MessengerServiceError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "FORBIDDEN"
      | "NOT_FOUND"
      | "VALIDATION"
      | "DEPARTMENT_NOT_FOUND"
      | "ROOM_INACTIVE"
      | "CONFLICT",
  ) {
    super(message);
    this.name = "MessengerServiceError";
  }
}
