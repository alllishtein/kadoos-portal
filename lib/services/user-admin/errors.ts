export class UserAdminServiceError extends Error {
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
    this.name = "UserAdminServiceError";
  }
}
