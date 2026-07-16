function intEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw == null || raw === "") return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function boolEnv(name: string, fallback: boolean): boolean {
  const raw = process.env[name];
  if (raw == null || raw === "") return fallback;
  return !["0", "false", "no", "off"].includes(raw.toLowerCase());
}

export function isDispatchEnabled(): boolean {
  return boolEnv("DISPATCH_ENABLED", true);
}

export function getDispatchBatchSize(override?: number): number {
  if (override !== undefined && override > 0) return override;
  return intEnv("DISPATCH_BATCH_SIZE", 25);
}

export function getStaleSendingSec(): number {
  return intEnv("DISPATCH_STALE_SENDING_SEC", 300);
}

export function getBackoffBaseSec(): number {
  return intEnv("DISPATCH_BACKOFF_BASE_SEC", 120);
}

export function getBackoffMaxSec(): number {
  return intEnv("DISPATCH_BACKOFF_MAX_SEC", 1800);
}

export function computeNextAttemptAt(attemptCount: number): Date {
  const base = getBackoffBaseSec();
  const max = getBackoffMaxSec();
  const delaySec = Math.min(base * 2 ** Math.max(0, attemptCount - 1), max);
  return new Date(Date.now() + delaySec * 1000);
}

export function truncateError(message: string, max = 500): string {
  if (message.length <= max) return message;
  return `${message.slice(0, max - 1)}…`;
}
