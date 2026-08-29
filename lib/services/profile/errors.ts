export class ProfileServiceError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "FORBIDDEN"
      | "NOT_FOUND"
      | "VALIDATION"
      | "UNAUTHORIZED"
      | "CONFLICT"
      | "INTERNAL",
  ) {
    super(message);
    this.name = "ProfileServiceError";
  }
}
