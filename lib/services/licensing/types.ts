import type { LicensedModule } from "@prisma/client";

/** Normalized claims returned by verifyLicenseKey and stored in claimsJson. */
export type LicenseClaims = {
  customerLabel: string;
  modules: LicensedModule[];
  issuedAt: Date;
  expiresAt: Date | null;
  tier: string | null;
  keyId: string;
};

export type LicenseSnapshot = {
  active: boolean;
  recordId: string | null;
  customerLabel: string | null;
  modules: LicensedModule[];
  tier: string | null;
  issuedAt: Date | null;
  expiresAt: Date | null;
  keyId: string | null;
  lastVerifiedAt: Date | null;
};

export const EMPTY_LICENSE_SNAPSHOT: LicenseSnapshot = {
  active: false,
  recordId: null,
  customerLabel: null,
  modules: [],
  tier: null,
  issuedAt: null,
  expiresAt: null,
  keyId: null,
  lastVerifiedAt: null,
};
