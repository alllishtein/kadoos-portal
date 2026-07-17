import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  myPayslipListQuerySchema,
  payslipLineIdParamSchema,
} from "@/lib/validations/payroll";
import { PayrollServiceError } from "../errors";
import { recordPayslipViewed } from "./access";
import { requireEmployeePayrollProfile } from "./permissions";
import {
  countPaidPayrollLines,
  findOwnedPaidPayrollLine,
  findPaidPayrollLines,
} from "./repository";

type PayrollViewSource = "API" | "PAGE" | "ACTION";

function serializeHistoryLine<
  T extends {
    grossAmount: { toString(): string };
    deductionsTotal: { toString(): string };
    advanceRecoveryTotal: { toString(): string };
    netAmount: { toString(): string };
  },
>(line: T) {
  return {
    ...line,
    grossAmount: line.grossAmount.toString(),
    deductionsTotal: line.deductionsTotal.toString(),
    advanceRecoveryTotal: line.advanceRecoveryTotal.toString(),
    netAmount: line.netAmount.toString(),
  };
}

export async function listMyPayrollHistory(actor: Actor, raw: unknown) {
  const parsed = myPayslipListQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid payroll history query", "VALIDATION");
  }

  const { page, pageSize, year, month } = parsed.data;
  const skip = (page - 1) * pageSize;
  const periodFilter: Prisma.PayrollPeriodWhereInput = {
    ...(year != null ? { year } : {}),
    ...(month != null ? { month } : {}),
  };

  return prisma.$transaction(async (tx) => {
    const profile = await requireEmployeePayrollProfile(tx, actor);
    const [items, total] = await Promise.all([
      findPaidPayrollLines(tx, profile.id, periodFilter, {
        skip,
        take: pageSize,
      }),
      countPaidPayrollLines(tx, profile.id, periodFilter),
    ]);

    return {
      items: items.map(serializeHistoryLine),
      total,
      page,
      pageSize,
      filters: { year: year ?? null, month: month ?? null },
    };
  });
}

export async function getMyPayrollLine(
  actor: Actor,
  lineId: string,
  options: { source?: PayrollViewSource } = {},
) {
  const parsed = payslipLineIdParamSchema.safeParse({ lineId });
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid payroll line id", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const profile = await requireEmployeePayrollProfile(tx, actor);
    const line = await findOwnedPaidPayrollLine(tx, parsed.data.lineId, profile.id);
    if (!line) {
      // Deliberately do not reveal whether another employee's line exists.
      throw new PayrollServiceError("Payroll line not found", "NOT_FOUND");
    }

    await recordPayslipViewed(tx, {
      lineId: line.id,
      actorId: actor.id,
      source: options.source,
    });

    return {
      ...serializeHistoryLine(line),
      baseSalary: line.baseSalary.toString(),
      earningsTotal: line.earningsTotal.toString(),
      items: line.items.map((item) => ({
        ...item,
        amount: item.amount.toString(),
      })),
    };
  });
}
