export type WebsiteErrorCode =
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION"
  | "CONFLICT"
  | "INVALID_STATE"
  | "RATE_LIMITED";

export class WebsiteServiceError extends Error {
  readonly code: WebsiteErrorCode;

  constructor(message: string, code: WebsiteErrorCode) {
    super(message);
    this.name = "WebsiteServiceError";
    this.code = code;
  }
}
