import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  runLineListQuerySchema,
  runListQuerySchema,
} from "@/lib/validations/payroll";
import { PayrollServiceError } from "../errors";
import { assertPayrollAccess } from "../permissions";
import {
  payrollRunDetailInclude,
  payrollRunListInclude,
} from "./repository";

export async function listPayrollRuns(actor: Actor, raw: unknown) {
  await assertPayrollAccess(actor);
  const parsed = runListQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid query", "VALIDATION");
  }
  const { page, pageSize, periodId, status } = parsed.data;
  const skip = (page - 1) * pageSize;
  const where: Prisma.PayrollRunWhereInput = {
    ...(periodId ? { periodId } : {}),
    ...(status ? { status } : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.payrollRun.findMany({
      where,
      include: payrollRunListInclude,
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.payrollRun.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

export async function getPayrollRun(actor: Actor, id: string) {
  await assertPayrollAccess(actor);
  const row = await prisma.payrollRun.findUnique({
    where: { id },
    include: payrollRunDetailInclude,
  });
  if (!row) throw new PayrollServiceError("Not found", "NOT_FOUND");
  return row;
}

export async function listPayrollRunLines(
  actor: Actor,
  runId: string,
  raw: unknown,
) {
  await assertPayrollAccess(actor);
  const run = await prisma.payrollRun.findUnique({
    where: { id: runId },
    select: { id: true },
  });
  if (!run) throw new PayrollServiceError("Not found", "NOT_FOUND");

  const parsed = runLineListQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid query", "VALIDATION");
  }
  const { page, pageSize, q } = parsed.data;
  const skip = (page - 1) * pageSize;

  const where: Prisma.PayrollLineWhereInput = {
    runId,
    ...(q
      ? {
          OR: [
            { employeeNumber: { contains: q, mode: "insensitive" } },
            { employeeName: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.payrollLine.findMany({
      where,
      include: {
        items: { orderBy: { sortOrder: "asc" } },
        employee: {
          select: {
            id: true,
            employeeNumber: true,
            user: { select: { id: true, name: true, mobile: true } },
          },
        },
      },
      orderBy: { employeeNumber: "asc" },
      skip,
      take: pageSize,
    }),
    prisma.payrollLine.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

export async function getPayrollRunLine(
  actor: Actor,
  runId: string,
  lineId: string,
) {
  await assertPayrollAccess(actor);
  const line = await prisma.payrollLine.findFirst({
    where: { id: lineId, runId },
    include: {
      items: { orderBy: { sortOrder: "asc" } },
      employee: {
        select: {
          id: true,
          employeeNumber: true,
          user: { select: { id: true, name: true, mobile: true } },
        },
      },
      run: { select: { id: true, status: true, runNumber: true } },
    },
  });
  if (!line) throw new PayrollServiceError("Not found", "NOT_FOUND");
  return line;
}

export async function listPayrollRunEvents(actor: Actor, runId: string) {
  await assertPayrollAccess(actor);
  const run = await prisma.payrollRun.findUnique({
    where: { id: runId },
    select: { id: true },
  });
  if (!run) throw new PayrollServiceError("Not found", "NOT_FOUND");

  return prisma.payrollRunEvent.findMany({
    where: { runId },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    include: {
      actor: { select: { id: true, name: true, mobile: true, role: true } },
    },
  });
}
