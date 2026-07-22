import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  advanceListQuerySchema,
  salaryAdvanceCreateSchema,
  salaryAdvanceUpdateSchema,
} from "@/lib/validations/payroll";
import { PayrollServiceError } from "./errors";
import {
  assertManageAdvances,
  assertPayrollAccess,
} from "./permissions";

function toDecimal(n: number): Prisma.Decimal {
  return new Prisma.Decimal(n);
}

function parseOptionalDate(value: string | null | undefined): Date | null {
  if (value == null || value === "") return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    throw new PayrollServiceError("Invalid date", "VALIDATION");
  }
  return d;
}

export async function listAdvances(actor: Actor, raw: unknown) {
  await assertPayrollAccess(actor);
  const parsed = advanceListQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid query", "VALIDATION");
  }
  const { page, pageSize, employeeId, status } = parsed.data;
  const skip = (page - 1) * pageSize;
  const where = {
    ...(employeeId ? { employeeId } : {}),
    ...(status ? { status } : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.salaryAdvance.findMany({
      where,
      include: {
        employee: {
          include: {
            user: { select: { id: true, name: true, mobile: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.salaryAdvance.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

export async function createAdvance(actor: Actor, raw: unknown) {
  await assertManageAdvances(actor);
  const parsed = salaryAdvanceCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  const employee = await prisma.employeeProfile.findUnique({
    where: { id: data.employeeId },
    select: { id: true, isPayrollActive: true },
  });
  if (!employee) throw new PayrollServiceError("Employee not found", "NOT_FOUND");

  return prisma.salaryAdvance.create({
    data: {
      employeeId: data.employeeId,
      amount: toDecimal(data.amount),
      balance: toDecimal(data.amount),
      status: "PENDING",
      notes: data.notes ?? null,
      createdById: actor.id,
    },
    include: {
      employee: {
        include: {
          user: { select: { id: true, name: true, mobile: true } },
        },
      },
    },
  });
}

export async function updateAdvance(actor: Actor, id: string, raw: unknown) {
  await assertManageAdvances(actor);
  const parsed = salaryAdvanceUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid input", "VALIDATION");
  }
  const existing = await prisma.salaryAdvance.findUnique({ where: { id } });
  if (!existing) throw new PayrollServiceError("Not found", "NOT_FOUND");
  if (existing.status === "VOIDED" || existing.status === "SETTLED") {
    throw new PayrollServiceError("Advance is terminal", "CONFLICT");
  }

  const data = parsed.data;
  if (data.status === "VOIDED") {
    return prisma.salaryAdvance.update({
      where: { id },
      data: { status: "VOIDED", balance: toDecimal(0) },
    });
  }

  return prisma.salaryAdvance.update({
    where: { id },
    data: {
      ...(data.status !== undefined ? { status: data.status } : {}),
      ...(data.notes !== undefined ? { notes: data.notes } : {}),
      ...(data.issuedAt !== undefined
        ? { issuedAt: parseOptionalDate(data.issuedAt) }
        : {}),
      ...(data.status === "DISBURSED" && !existing.issuedAt && data.issuedAt === undefined
        ? { issuedAt: new Date() }
        : {}),
    },
  });
}
