import type { PayrollRunStatus } from "@prisma/client";

import { PayrollServiceError } from "../errors";
import {
  assertPayrollRunTransition,
  isPayrollRunLineImmutable,
} from "./transitions";

/**
 * Generate / regenerate — DRAFT only.
 * Do not use assertPayrollRunTransition(…, "GENERATED"): IN_REVIEW → GENERATED
 * is the reject path and must not unlock generate.
 */
export function assertCanGenerate(status: PayrollRunStatus) {
  if (status !== "DRAFT") {
    throw new PayrollServiceError(
      "Generate requires DRAFT status",
      "CONFLICT",
    );
  }
}

/** GENERATED → DRAFT (reset-to-draft). Forbidden once ≥ IN_REVIEW. */
export function assertCanResetToDraft(status: PayrollRunStatus) {
  assertPayrollRunTransition(status, "DRAFT");
}

/**
 * Manual line/item edits — only while lines are mutable
 * (DRAFT | GENERATED; frozen once ≥ IN_REVIEW).
 */
export function assertCanAdjust(status: PayrollRunStatus) {
  if (isPayrollRunLineImmutable(status)) {
    throw new PayrollServiceError(
      "Adjust not allowed for this run status",
      "CONFLICT",
    );
  }
}

/** Regenerate is generate-from-DRAFT only. */
export function assertCanRegenerate(status: PayrollRunStatus) {
  assertCanGenerate(status);
}
