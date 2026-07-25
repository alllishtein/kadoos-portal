import type { LicensedModule } from "@prisma/client";
import { cache } from "react";

import { prisma } from "@/lib/db/prisma";

import { LicenseServiceError } from "./errors";
import {
  EMPTY_LICENSE_SNAPSHOT,
  type LicenseSnapshot,
} from "./types";
import { verifyLicenseKey } from "./verify";

/** Short TTL for cross-request snapshot cache (not auth or permissions). */
export const LICENSE_SNAPSHOT_TTL_MS = 45_000;

let processCache: {
  snapshot: LicenseSnapshot;
  expiresAtMs: number;
} | null = null;

export function invalidateLicenseSnapshotCache() {
  processCache = null;
}

async function loadLicenseSnapshotFromDb(): Promise<LicenseSnapshot> {
  const record = await prisma.licenseRecord.findFirst({
    where: { status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      licenseKey: true,
      customerLabel: true,
      modules: true,
      tier: true,
      issuedAt: true,
      expiresAt: true,
      keyId: true,
      lastVerifiedAt: true,
    },
  });

  if (!record) {
    return EMPTY_LICENSE_SNAPSHOT;
  }

  try {
    const claims = verifyLicenseKey(record.licenseKey);
    const now = new Date();
    await prisma.licenseRecord.update({
      where: { id: record.id },
      data: { lastVerifiedAt: now },
    });

    return {
      active: true,
      recordId: record.id,
      customerLabel: claims.customerLabel,
      modules: claims.modules,
      tier: claims.tier,
      issuedAt: claims.issuedAt,
      expiresAt: claims.expiresAt,
      keyId: claims.keyId,
      lastVerifiedAt: now,
    };
  } catch {
    return EMPTY_LICENSE_SNAPSHOT;
  }
}

async function getLicenseSnapshotUncached(): Promise<LicenseSnapshot> {
  const nowMs = Date.now();
  if (processCache && processCache.expiresAtMs > nowMs) {
    return processCache.snapshot;
  }

  const snapshot = await loadLicenseSnapshotFromDb();
  processCache = {
    snapshot,
    expiresAtMs: nowMs + LICENSE_SNAPSHOT_TTL_MS,
  };
  return snapshot;
}

/**
 * Current deployment entitlement. Request-scoped memo + short process TTL.
 * Bootstrap (L15): no ACTIVE record → active=false, modules=[].
 */
export const getLicenseSnapshot = cache(getLicenseSnapshotUncached);

export function isModuleLicensed(
  snapshot: LicenseSnapshot,
  module: LicensedModule,
): boolean {
  if (!snapshot.active) return false;
  return snapshot.modules.includes(module);
}

export async function isModuleLicensedNow(
  module: LicensedModule,
): Promise<boolean> {
  const snapshot = await getLicenseSnapshot();
  return isModuleLicensed(snapshot, module);
}

export async function assertModuleLicensed(module: LicensedModule) {
  const snapshot = await getLicenseSnapshot();
  if (!isModuleLicensed(snapshot, module)) {
    throw new LicenseServiceError(
      "Module is not licensed",
      "MODULE_LOCKED",
      module,
    );
  }
}
