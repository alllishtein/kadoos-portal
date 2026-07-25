import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { payrollAdvanceReportQuerySchema } from "@/lib/validations/payroll";
import { PayrollServiceError } from "../errors";
import { assertPayrollReportAccess } from "../permissions";
import type { PayrollReportFilters } from "./summary";

function buildRecoveryWhere(
  filters: PayrollReportFilters,
): Prisma.PayrollLineItemWhereInput {
  return {
    kind: "ADVANCE_RECOVERY",
    sourceAdvanceId: { not: null },
    line: {
      ...(filters.employeeId ? { employeeId: filters.employeeId } : {}),
      run: {
        ...(filters.status ? { status: filters.status } : {}),
        period: {
          ...(filters.year != null ? { year: filters.year } : {}),
          ...(filters.month != null ? { month: filters.month } : {}),
        },
      },
    },
  };
}

export async function getAdvanceRecoveryRegister(
  actor: Actor,
  raw: unknown,
) {
  await assertPayrollReportAccess(actor);
  const parsed = payrollAdvanceReportQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid advance filters", "VALIDATION");
  }

  const { page, pageSize, ...filters } = parsed.data;
  const where = buildRecoveryWhere(filters);
  const skip = (page - 1) * pageSize;

  const [items, total] = await prisma.$transaction([
    prisma.payrollLineItem.findMany({
      where,
      select: {
        id: true,
        sourceAdvanceId: true,
        amount: true,
        line: {
          select: {
            employeeNumber: true,
            employeeName: true,
            employee: {
              select: {
                id: true,
                user: { select: { name: true } },
              },
            },
            run: {
              select: {
                id: true,
                runNumber: true,
                status: true,
                period: {
                  select: { label: true, year: true, month: true },
                },
              },
            },
          },
        },
      },
      orderBy: [
        { line: { run: { period: { year: "desc" } } } },
        { line: { run: { period: { month: "desc" } } } },
        { createdAt: "desc" },
      ],
      skip,
      take: pageSize,
    }),
    prisma.payrollLineItem.count({ where }),
  ]);

  const advanceIds = [
    ...new Set(
      items
        .map((item) => item.sourceAdvanceId)
        .filter((id): id is string => Boolean(id)),
    ),
  ];
  const advances = await prisma.salaryAdvance.findMany({
    where: { id: { in: advanceIds } },
    select: { id: true, amount: true, balance: true, status: true },
  });
  const advanceMap = new Map(advances.map((advance) => [advance.id, advance]));

  return {
    items: items.map((item) => {
      const advance = item.sourceAdvanceId
        ? advanceMap.get(item.sourceAdvanceId)
        : undefined;
      return {
        id: item.id,
        advanceId: item.sourceAdvanceId,
        employeeId: item.line.employee.id,
        employeeNumber: item.line.employeeNumber,
        employeeName:
          item.line.employeeName ?? item.line.employee.user.name ?? "—",
        originalBalance: advance?.amount.toString() ?? null,
        outstandingBalance: advance?.balance.toString() ?? null,
        advanceStatus: advance?.status ?? null,
        recoveredAmount: item.amount.toString(),
        run: item.line.run,
      };
    }),
    total,
    page,
    pageSize,
    filters,
  };
}

export async function getAllAdvanceRecoveryRows(
  actor: Actor,
  raw: unknown,
) {
  const parsed = payrollAdvanceReportQuerySchema.safeParse({
    ...(typeof raw === "object" && raw ? raw : {}),
    page: 1,
    pageSize: 100,
  });
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid advance filters", "VALIDATION");
  }

  const first = await getAdvanceRecoveryRegister(actor, parsed.data);
  if (first.total <= first.pageSize) return first.items;

  const rows = [...first.items];
  const pages = Math.ceil(first.total / first.pageSize);
  for (let page = 2; page <= pages; page += 1) {
    const next = await getAdvanceRecoveryRegister(actor, {
      ...parsed.data,
      page,
    });
    rows.push(...next.items);
  }
  return rows;
}
