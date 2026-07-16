import { claimDeliveries } from "./claim";
import { getDispatchBatchSize } from "./config";
import {
  classifyDeliveryError,
  errorMessage as formatError,
} from "./errors";
import {
  finalizeFailed,
  finalizeRetry,
  finalizeSent,
} from "./finalize";
import { recoverStaleSending } from "./recover";
import { resolveDelivery } from "./resolve";
import { sendResolved } from "./send";
import {
  emptyDispatchStats,
  type DispatchBatchOptions,
  type DispatchBatchStats,
} from "./types";

/**
 * Claim, send (sequentially), and finalize a batch of SMS/EMAIL deliveries.
 */
export async function processDispatchBatch(
  options: DispatchBatchOptions = {},
): Promise<DispatchBatchStats> {
  const started = Date.now();
  const stats = emptyDispatchStats();
  const channel = options.channel ?? "ALL";
  const batchSize = getDispatchBatchSize(options.batchSize);

  stats.recovered = await recoverStaleSending(channel);

  const claimed = await claimDeliveries(batchSize, channel);
  stats.claimed = claimed.length;

  for (const row of claimed) {
    try {
      const resolvedOutcome = await resolveDelivery(row);
      if (!resolvedOutcome.ok) {
        const finalized = await finalizeFailed(
          row.id,
          resolvedOutcome.message,
        );
        if (finalized) {
          stats.failed += 1;
        } else {
          stats.skipped += 1;
        }
        continue;
      }

      let sendOutcome;
      try {
        sendOutcome = await sendResolved(resolvedOutcome.resolved);
      } catch (error) {
        const kind = classifyDeliveryError(row.channel, error);
        const msg = formatError(error);

        if (kind === "permanent" || row.attemptCount >= row.maxAttempts) {
          const finalized = await finalizeFailed(row.id, msg);
          if (finalized) stats.failed += 1;
          else stats.skipped += 1;
        } else {
          const finalized = await finalizeRetry(row.id, row.attemptCount, msg);
          if (finalized) stats.retried += 1;
          else stats.skipped += 1;
        }
        console.error(
          `[dispatch] deliveryId=${row.id} channel=${row.channel} kind=${kind} error=${msg}`,
        );
        continue;
      }

      const finalized = await finalizeSent(
        row.id,
        sendOutcome.providerName,
        sendOutcome.providerMessageId,
      );
      if (finalized) {
        stats.sent += 1;
      } else {
        stats.skipped += 1;
      }
    } catch (error) {
      const msg = formatError(error);
      const kind = classifyDeliveryError(row.channel, error);
      if (kind === "permanent" || row.attemptCount >= row.maxAttempts) {
        const finalized = await finalizeFailed(row.id, msg);
        if (finalized) stats.failed += 1;
        else stats.skipped += 1;
      } else {
        const finalized = await finalizeRetry(row.id, row.attemptCount, msg);
        if (finalized) stats.retried += 1;
        else stats.skipped += 1;
      }
      console.error(
        `[dispatch] deliveryId=${row.id} channel=${row.channel} unexpected error=${msg}`,
      );
    }
  }

  stats.durationMs = Date.now() - started;
  console.info(
    `[dispatch] claimed=${stats.claimed} sent=${stats.sent} failed=${stats.failed} retried=${stats.retried} recovered=${stats.recovered} skipped=${stats.skipped} durationMs=${stats.durationMs}`,
  );
  return stats;
}
