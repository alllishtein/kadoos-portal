export { applyLicense } from "./apply";
export { LicenseServiceError } from "./errors";
export { canApplyLicense, assertCanApplyLicense } from "./permissions";
export {
  getLicenseSnapshot,
  invalidateLicenseSnapshotCache,
  isModuleLicensed,
  isModuleLicensedNow,
  assertModuleLicensed,
  LICENSE_SNAPSHOT_TTL_MS,
} from "./snapshot";
export type { LicenseClaims, LicenseSnapshot } from "./types";
export { EMPTY_LICENSE_SNAPSHOT } from "./types";
export { hashLicenseKey, verifyLicenseKey } from "./verify";
