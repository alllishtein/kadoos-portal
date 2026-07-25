import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { LicenseServiceError } from "./errors";
import { assertCanApplyLicense } from "./permissions";
import { invalidateLicenseSnapshotCache } from "./snapshot";
import { hashLicenseKey, verifyLicenseKey } from "./verify";

export async function applyLicense(actor: Actor, raw: string) {
  assertCanApplyLicense(actor);

  const trimmed = raw.trim();
  if (!trimmed) {
    throw new LicenseServiceError("License key is required", "VALIDATION");
  }

  const claims = verifyLicenseKey(trimmed);
  const licenseKeyHash = hashLicenseKey(trimmed);
  const now = new Date();

  const record = await prisma.$transaction(async (tx) => {
    await tx.licenseRecord.updateMany({
      where: { status: "ACTIVE" },
      data: {
        status: "SUPERSEDED",
        supersededAt: now,
      },
    });

    return tx.licenseRecord.create({
      data: {
        licenseKey: trimmed,
        licenseKeyHash,
        status: "ACTIVE",
        customerLabel: claims.customerLabel,
        modules: claims.modules,
        tier: claims.tier,
        issuedAt: claims.issuedAt,
        expiresAt: claims.expiresAt,
        keyId: claims.keyId,
        claimsJson: {
          customerLabel: claims.customerLabel,
          modules: claims.modules,
          issuedAt: claims.issuedAt.toISOString(),
          expiresAt: claims.expiresAt?.toISOString() ?? null,
          tier: claims.tier,
          keyId: claims.keyId,
        },
        appliedById: actor.id,
        lastVerifiedAt: now,
      },
      select: {
        id: true,
        customerLabel: true,
        modules: true,
        tier: true,
        issuedAt: true,
        expiresAt: true,
        keyId: true,
        createdAt: true,
      },
    });
  });

  invalidateLicenseSnapshotCache();

  return record;
}
