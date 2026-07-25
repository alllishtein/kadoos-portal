import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  periodListQuerySchema,
  payrollPeriodCreateSchema,
  payrollPeriodUpdateSchema,
} from "@/lib/validations/payroll";
import { PayrollServiceError } from "./errors";
import {
  assertManagePeriods,
  assertPayrollAccess,
} from "./permissions";

function parseDate(value: string, field: string): Date {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    throw new PayrollServiceError(`Invalid ${field}`, "VALIDATION");
  }
  return d;
}

export async function listPeriods(actor: Actor, raw: unknown) {
  await assertPayrollAccess(actor);
  const parsed = periodListQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid query", "VALIDATION");
  }
  const { page, pageSize, status } = parsed.data;
  const skip = (page - 1) * pageSize;
  const where = status ? { status } : {};

  const [items, total] = await prisma.$transaction([
    prisma.payrollPeriod.findMany({
      where,
      include: {
        createdBy: { select: { id: true, name: true } },
      },
      orderBy: [{ year: "desc" }, { month: "desc" }],
      skip,
      take: pageSize,
    }),
    prisma.payrollPeriod.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

export async function getPeriod(actor: Actor, id: string) {
  await assertPayrollAccess(actor);
  const row = await prisma.payrollPeriod.findUnique({
    where: { id },
    include: {
      createdBy: { select: { id: true, name: true } },
    },
  });
  if (!row) throw new PayrollServiceError("Not found", "NOT_FOUND");
  return row;
}

export async function createPeriod(actor: Actor, raw: unknown) {
  await assertManagePeriods(actor);
  const parsed = payrollPeriodCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;
  const startDate = parseDate(data.startDate, "startDate");
  const endDate = parseDate(data.endDate, "endDate");
  if (endDate < startDate) {
    throw new PayrollServiceError("endDate before startDate", "VALIDATION");
  }

  try {
    return await prisma.payrollPeriod.create({
      data: {
        label: data.label,
        year: data.year,
        month: data.month,
        startDate,
        endDate,
        notes: data.notes ?? null,
        createdById: actor.id,
        status: "OPEN",
      },
      include: {
        createdBy: { select: { id: true, name: true } },
      },
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new PayrollServiceError("Period already exists", "CONFLICT");
    }
    throw error;
  }
}

export async function updatePeriod(actor: Actor, id: string, raw: unknown) {
  await assertManagePeriods(actor);
  const parsed = payrollPeriodUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid input", "VALIDATION");
  }
  const existing = await prisma.payrollPeriod.findUnique({ where: { id } });
  if (!existing) throw new PayrollServiceError("Not found", "NOT_FOUND");

  const data = parsed.data;
  const startDate = data.startDate
    ? parseDate(data.startDate, "startDate")
    : existing.startDate;
  const endDate = data.endDate
    ? parseDate(data.endDate, "endDate")
    : existing.endDate;
  if (endDate < startDate) {
    throw new PayrollServiceError("endDate before startDate", "VALIDATION");
  }

  if (existing.status === "CLOSED" && data.status === undefined) {
    // Allow metadata edits on closed periods; status change handled below.
  }

  return prisma.payrollPeriod.update({
    where: { id },
    data: {
      ...(data.label !== undefined ? { label: data.label } : {}),
      ...(data.notes !== undefined ? { notes: data.notes } : {}),
      ...(data.status !== undefined ? { status: data.status } : {}),
      startDate,
      endDate,
    },
    include: {
      createdBy: { select: { id: true, name: true } },
    },
  });
}

export async function closePeriod(actor: Actor, id: string) {
  return updatePeriod(actor, id, { status: "CLOSED" });
}

export async function reopenPeriod(actor: Actor, id: string) {
  return updatePeriod(actor, id, { status: "OPEN" });
}
