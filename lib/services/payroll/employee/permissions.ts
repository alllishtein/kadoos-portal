import type { Actor } from "@/lib/services/crm/visibility";
import type { DbClient } from "@/lib/services/recruitment/repository";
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
  const profile = await findEmployeeProfileByUserId(db, actor.id);
  if (!profile || !profile.user.isActive) {
    throw new PayrollServiceError("Employee payroll access denied", "FORBIDDEN");
  }
  return profile;
}
