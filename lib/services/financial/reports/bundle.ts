import type { Actor } from "@/lib/services/crm/visibility";
import { assertFinanceAccess } from "../permissions";
import {
  aggregateFinanceReports,
  describeReportFilters,
} from "./aggregate";
import { parseFinanceReportQuery } from "./filters";

export type FinanceReportBundle = {
  filters: {
    from: string;
    to: string;
    type?: string;
    category?: string;
    status: string;
    source?: string;
    isDefaultRange: boolean;
  };
  byMonth: Array<{ month: string; income: number; expense: number }>;
  byIncomeCategory: Array<{ category: string; total: number }>;
  byExpenseCategory: Array<{ category: string; total: number }>;
  byCompany: Array<{
    companyId: string | null;
    label: string;
    income: number;
    expense: number;
  }>;
  byProject: Array<{
    projectId: string | null;
    label: string;
    income: number;
    expense: number;
  }>;
  pendingChecks: Array<{
    id: string;
    transactionNumber: string;
    amount: number;
    checkDueDate: Date | null;
    companyLabel: string | null;
  }>;
};

export async function getFinanceReports(
  actor: Actor,
  rawFilters: unknown = {},
): Promise<FinanceReportBundle> {
  // P2 M3: ACCOUNTANT may view filtered reports to use the same export UX.
  await assertFinanceAccess(actor);

  const { filters, range, where, pendingWhere } =
    parseFinanceReportQuery(rawFilters);
  const aggregates = await aggregateFinanceReports(where, pendingWhere);

  return {
    filters: describeReportFilters(filters, range),
    byMonth: aggregates.byMonth,
    byIncomeCategory: aggregates.byIncomeCategory,
    byExpenseCategory: aggregates.byExpenseCategory,
    byCompany: aggregates.byCompany,
    byProject: aggregates.byProject,
    pendingChecks: aggregates.pendingChecks,
  };
}
