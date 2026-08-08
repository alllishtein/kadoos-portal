/**
 * Seed / local-dev demo staff mobiles (prisma/seed.ts defaults).
 * Never treat the live production owner as disposable — deactivation
 * skips SUPER_ADMIN when they would be the last active one.
 */
export const DEMO_SEED_STAFF_MOBILES = [
  "09120000000",
  "09120000001",
  "09120000002",
  "09120000003",
  "09120000004",
] as const;

/** Non–super-admin demo accounts created by seed for local exercises. */
export const DEMO_SEED_NON_ADMIN_MOBILES = [
  "09120000001",
  "09120000002",
  "09120000003",
  "09120000004",
] as const;

export function shouldSeedDemoStaffUsers(): boolean {
  if (process.env.SEED_DEMO_USERS?.trim().toLowerCase() === "true") {
    return true;
  }
  if (process.env.SEED_DEMO_USERS?.trim().toLowerCase() === "false") {
    return false;
  }
  return process.env.NODE_ENV !== "production";
}

export function isDemoSeedMobile(mobile: string): boolean {
  return (DEMO_SEED_STAFF_MOBILES as readonly string[]).includes(mobile);
}
