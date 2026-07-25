import type { Actor } from "@/lib/services/crm/visibility";
import { assertModuleLicensed } from "@/lib/services/licensing";
import type { DbClient } from "@/lib/services/recruitment/repository";
import { LicensedModule } from "@prisma/client";
import { PayrollServiceError } from "../errors";
import { findEmployeeProfileByUserId } from "./repository";

export type EmployeePayrollProfile = NonNullable<
  Awaited<ReturnType<typeof findEmployeeProfileByUserId>>
>;

/**
 * Employee self-service is a capability granted only by EmployeeProfile.
 * The profile is always resolved from the authenticated actor; callers cannot
 * choose an employeeId or userId.
 */
export async function requireEmployeePayrollProfile(
  db: DbClient,
  actor: Actor,
): Promise<EmployeePayrollProfile> {
  await assertModuleLicensed(LicensedModule.PAYROLL);
  const profile = await findEmployeeProfileByUserId(db, actor.id);
  if (!profile || !profile.user.isActive) {
    throw new PayrollServiceError("Employee payroll access denied", "FORBIDDEN");
  }
  return profile;
}
