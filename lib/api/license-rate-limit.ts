import { prisma } from "@/lib/db/prisma";
import { LicenseServiceError } from "@/lib/services/licensing/errors";

/** OTP-style DB window (see lib/auth/otp.ts MAX_REQUESTS_PER_HOUR). */
const MAX_APPLY_PER_HOUR = 10;
const APPLY_COOLDOWN_MS = 60_000;

/**
 * Rate-limit license apply attempts per SUPER_ADMIN actor.
 * Counts successful applies in DB (OTP challenge-count pattern) plus a short
 * cooldown after the most recent apply row for this actor.
 */
export async function assertLicenseApplyRateLimit(actorId: string): Promise<void> {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const recentCount = await prisma.licenseRecord.count({
    where: { appliedById: actorId, createdAt: { gte: oneHourAgo } },
  });
  if (recentCount >= MAX_APPLY_PER_HOUR) {
    throw new LicenseServiceError(
      "Too many license apply attempts",
      "VALIDATION",
    );
  }

  const latest = await prisma.licenseRecord.findFirst({
    where: { appliedById: actorId },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  if (
    latest &&
    Date.now() - latest.createdAt.getTime() < APPLY_COOLDOWN_MS
  ) {
    throw new LicenseServiceError(
      "License apply cooldown active",
      "VALIDATION",
    );
  }
}
