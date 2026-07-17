import type { PayrollRunStatus } from "@prisma/client";

import { PayrollServiceError } from "../errors";

export function assertCanGenerate(status: PayrollRunStatus) {
  if (status !== "DRAFT") {
    throw new PayrollServiceError(
      "Generate requires DRAFT status",
      "CONFLICT",
    );
  }
}

export function assertCanResetToDraft(status: PayrollRunStatus) {
  if (status !== "GENERATED") {
    throw new PayrollServiceError(
      "Reset to draft requires GENERATED status",
      "CONFLICT",
    );
  }
}

export function assertCanAdjust(status: PayrollRunStatus) {
  if (status !== "DRAFT" && status !== "GENERATED") {
    throw new PayrollServiceError(
      "Adjust not allowed for this run status",
      "CONFLICT",
    );
  }
}

export function assertCanRegenerate(status: PayrollRunStatus) {
  assertCanGenerate(status);
}
