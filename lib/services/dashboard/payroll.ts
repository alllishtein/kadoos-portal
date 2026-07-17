import type {
  PayrollPeriodStatus,
  PayrollRunStatus,
} from "@prisma/client";

import type { Actor } from "@/lib/services/crm/visibility";
import { listEmployees } from "@/lib/services/payroll/employees";
import { listPeriods } from "@/lib/services/payroll/periods";
import { listPayrollRuns } from "@/lib/services/payroll/runs/queries";

export type DashboardPayrollOverview = {
  activeEmployeeCount: number;
  latestPeriod: {
    id: string;
    label: string;
    year: number;
    month: number;
    status: PayrollPeriodStatus;
  } | null;
  latestRun: {
    id: string;
    runNumber: string;
    status: PayrollRunStatus;
    employeeCount: number;
    grossTotal: string;
    netTotal: string;
    currency: string;
    paid: boolean;
  } | null;
};

export async function getDashboardPayrollOverview(
  actor: Actor,
): Promise<DashboardPayrollOverview> {
  const [periodResult, employeeResult] = await Promise.all([
    listPeriods(actor, { page: 1, pageSize: 1 }),
    listEmployees(actor, {
      page: 1,
      pageSize: 1,
      isPayrollActive: "true",
    }),
  ]);

  const period = periodResult.items[0];
  const run = period
    ? (
        await listPayrollRuns(actor, {
          page: 1,
          pageSize: 1,
          periodId: period.id,
        })
      ).items[0]
    : undefined;

  return {
    activeEmployeeCount: employeeResult.total,
    latestPeriod: period
      ? {
          id: period.id,
          label: period.label,
          year: period.year,
          month: period.month,
          status: period.status,
        }
      : null,
    latestRun: run
      ? {
          id: run.id,
          runNumber: run.runNumber,
          status: run.status,
          employeeCount: run.employeeCount,
          grossTotal: run.grossTotal.toString(),
          netTotal: run.netTotal.toString(),
          currency: run.currency,
          // Prefer status over paidAt: voided paid runs retain paidAt.
          paid: run.status === "PAID",
        }
      : null,
  };
}
