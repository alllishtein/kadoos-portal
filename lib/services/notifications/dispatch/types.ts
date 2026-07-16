export type DispatchChannelFilter = "SMS" | "EMAIL" | "ALL";

export type DispatchBatchOptions = {
  batchSize?: number;
  channel?: DispatchChannelFilter;
};

export type DispatchBatchStats = {
  claimed: number;
  sent: number;
  failed: number;
  retried: number;
  recovered: number;
  skipped: number;
  durationMs: number;
};

export type ClaimedDelivery = {
  id: string;
  notificationId: string;
  channel: "SMS" | "EMAIL";
  attemptCount: number;
  maxAttempts: number;
};

export type ResolvedDelivery = {
  deliveryId: string;
  channel: "SMS" | "EMAIL";
  providerName: string;
  destination: string;
  subject?: string;
  text: string;
  html?: string;
  attemptCount: number;
  maxAttempts: number;
};

export function emptyDispatchStats(): DispatchBatchStats {
  return {
    claimed: 0,
    sent: 0,
    failed: 0,
    retried: 0,
    recovered: 0,
    skipped: 0,
    durationMs: 0,
  };
}
