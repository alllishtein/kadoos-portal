export type AnalyticsErrorCode = "FORBIDDEN" | "VALIDATION" | "UNAUTHORIZED";

export class AnalyticsServiceError extends Error {
  readonly code: AnalyticsErrorCode;

  constructor(message: string, code: AnalyticsErrorCode) {
    super(message);
    this.name = "AnalyticsServiceError";
    this.code = code;
  }
}
