import { processDispatchBatch } from "./process";

/**
 * Fail-open near-instant EMAIL flush after domain emit (ADR-021 still async).
 * Cron remains the safety net.
 */
export function kickEmailDispatch(batchSize = 20): void {
  void processDispatchBatch({ channel: "EMAIL", batchSize }).catch((err) => {
    console.error("[notifications.kick-email]", err);
  });
}
