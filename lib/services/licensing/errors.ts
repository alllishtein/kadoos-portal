import type { LicensedModule } from "@prisma/client";

export class LicenseServiceError extends Error {
  constructor(
    message: string,
    public readonly code: "VALIDATION" | "MODULE_LOCKED" | "FORBIDDEN",
    public readonly module?: LicensedModule,
  ) {
    super(message);
    this.name = "LicenseServiceError";
  }
}
