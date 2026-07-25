import type { LicenseStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { assertCanApplyLicense } from "./permissions";
import { getLicenseSnapshot } from "./snapshot";
import type { LicenseSnapshot } from "./types";

export type LicenseHistoryItem = {
  id: string;
  status: LicenseStatus;
  customerLabel: string | null;
  moduleCount: number;
  tier: string | null;
  keyId: string | null;
  appliedAt: string;
  appliedBy: {
    id: string;
    name: string | null;
    mobile: string;
  };
};

export type LicenseAdminStatus = {
  current: LicenseSnapshot;
  history: LicenseHistoryItem[];
};

/**
 * SUPER_ADMIN license console read model. Exempt from module licensing (ADR-037).
 */
export async function getLicenseAdminStatus(
  actor: Actor,
): Promise<LicenseAdminStatus> {
  assertCanApplyLicense(actor);

  const [current, rows] = await Promise.all([
    getLicenseSnapshot(),
    prisma.licenseRecord.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        status: true,
        customerLabel: true,
        modules: true,
        tier: true,
        keyId: true,
        createdAt: true,
        appliedBy: {
          select: { id: true, name: true, mobile: true },
        },
      },
    }),
  ]);

  return {
    current,
    history: rows.map((row) => ({
      id: row.id,
      status: row.status,
      customerLabel: row.customerLabel,
      moduleCount: row.modules.length,
      tier: row.tier,
      keyId: row.keyId,
      appliedAt: row.createdAt.toISOString(),
      appliedBy: row.appliedBy,
    })),
  };
}
