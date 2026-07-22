import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  compensationProfileCreateSchema,
  compensationProfileUpdateSchema,
} from "@/lib/validations/payroll";
import { PayrollServiceError } from "./errors";
import {
  assertManageCompensation,
  assertPayrollAccess,
} from "./permissions";

function parseDate(value: string, field: string): Date {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    throw new PayrollServiceError(`Invalid ${field}`, "VALIDATION");
  }
  return d;
}

function parseOptionalDate(value: string | null | undefined): Date | null {
  if (value == null || value === "") return null;
  return parseDate(value, "date");
}

function toDecimal(n: number): Prisma.Decimal {
  return new Prisma.Decimal(n);
}

export async function listCompensationProfiles(
  actor: Actor,
  employeeId: string,
) {
  await assertPayrollAccess(actor);
  const employee = await prisma.employeeProfile.findUnique({
    where: { id: employeeId },
    select: { id: true },
  });
  if (!employee) throw new PayrollServiceError("Not found", "NOT_FOUND");

  return prisma.compensationProfile.findMany({
    where: { employeeId },
    include: { components: { orderBy: { sortOrder: "asc" } } },
    orderBy: { effectiveFrom: "desc" },
  });
}

export async function getCompensationProfile(actor: Actor, id: string) {
  await assertPayrollAccess(actor);
  const row = await prisma.compensationProfile.findUnique({
    where: { id },
    include: {
      components: { orderBy: { sortOrder: "asc" } },
      employee: {
        include: {
          user: { select: { id: true, name: true, mobile: true } },
        },
      },
    },
  });
  if (!row) throw new PayrollServiceError("Not found", "NOT_FOUND");
  return row;
}

export async function createCompensationProfile(actor: Actor, raw: unknown) {
  await assertManageCompensation(actor);
  const parsed = compensationProfileCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  const employee = await prisma.employeeProfile.findUnique({
    where: { id: data.employeeId },
    select: { id: true },
  });
  if (!employee) throw new PayrollServiceError("Employee not found", "NOT_FOUND");

  const effectiveFrom = parseDate(data.effectiveFrom, "effectiveFrom");
  const effectiveTo = parseOptionalDate(data.effectiveTo);
  if (effectiveTo && effectiveTo < effectiveFrom) {
    throw new PayrollServiceError("effectiveTo before effectiveFrom", "VALIDATION");
  }

  const components = data.components ?? [];

  return prisma.compensationProfile.create({
    data: {
      employeeId: data.employeeId,
      effectiveFrom,
      effectiveTo,
      baseSalary: toDecimal(data.baseSalary),
      currency: data.currency ?? "IRR",
      notes: data.notes ?? null,
      createdById: actor.id,
      components: {
        create: components.map((c, i) => ({
          type: c.type,
          label: c.label,
          amount: toDecimal(c.amount),
          isTaxable: c.isTaxable ?? true,
          sortOrder: c.sortOrder ?? i,
        })),
      },
    },
    include: { components: { orderBy: { sortOrder: "asc" } } },
  });
}

export async function updateCompensationProfile(
  actor: Actor,
  id: string,
  raw: unknown,
) {
  await assertManageCompensation(actor);
  const parsed = compensationProfileUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid input", "VALIDATION");
  }
  const existing = await prisma.compensationProfile.findUnique({
    where: { id },
  });
  if (!existing) throw new PayrollServiceError("Not found", "NOT_FOUND");

  const data = parsed.data;
  const effectiveFrom = data.effectiveFrom
    ? parseDate(data.effectiveFrom, "effectiveFrom")
    : existing.effectiveFrom;
  const effectiveTo =
    data.effectiveTo !== undefined
      ? parseOptionalDate(data.effectiveTo)
      : existing.effectiveTo;
  if (effectiveTo && effectiveTo < effectiveFrom) {
    throw new PayrollServiceError("effectiveTo before effectiveFrom", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    if (data.components) {
      await tx.compensationComponent.deleteMany({
        where: { compensationProfileId: id },
      });
      await tx.compensationComponent.createMany({
        data: data.components.map((c, i) => ({
          compensationProfileId: id,
          type: c.type,
          label: c.label,
          amount: toDecimal(c.amount),
          isTaxable: c.isTaxable ?? true,
          sortOrder: c.sortOrder ?? i,
        })),
      });
    }

    return tx.compensationProfile.update({
      where: { id },
      data: {
        effectiveFrom,
        effectiveTo,
        ...(data.baseSalary !== undefined
          ? { baseSalary: toDecimal(data.baseSalary) }
          : {}),
        ...(data.currency !== undefined ? { currency: data.currency } : {}),
        ...(data.notes !== undefined ? { notes: data.notes } : {}),
      },
      include: { components: { orderBy: { sortOrder: "asc" } } },
    });
  });
}
