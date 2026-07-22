import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  employeeListQuerySchema,
  employeeProfileCreateSchema,
  employeeProfileUpdateSchema,
} from "@/lib/validations/payroll";
import { PayrollServiceError } from "./errors";
import {
  assertManageEmployees,
  assertPayrollAccess,
} from "./permissions";

function parseOptionalDate(value: string | null | undefined): Date | null {
  if (value == null || value === "") return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    throw new PayrollServiceError("Invalid date", "VALIDATION");
  }
  return d;
}

const employeeInclude = {
  user: { select: { id: true, name: true, mobile: true, email: true, role: true, isActive: true } },
  department: { select: { id: true, nameFa: true, slug: true } },
} satisfies Prisma.EmployeeProfileInclude;

export async function listEmployees(actor: Actor, raw: unknown) {
  await assertPayrollAccess(actor);
  const parsed = employeeListQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid query", "VALIDATION");
  }
  const { page, pageSize, q, isPayrollActive } = parsed.data;
  const skip = (page - 1) * pageSize;

  const where: Prisma.EmployeeProfileWhereInput = {
    ...(isPayrollActive === "true"
      ? { isPayrollActive: true }
      : isPayrollActive === "false"
        ? { isPayrollActive: false }
        : {}),
    ...(q
      ? {
          OR: [
            { employeeNumber: { contains: q, mode: "insensitive" } },
            { user: { name: { contains: q, mode: "insensitive" } } },
            { user: { mobile: { contains: q } } },
          ],
        }
      : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.employeeProfile.findMany({
      where,
      include: employeeInclude,
      orderBy: { employeeNumber: "asc" },
      skip,
      take: pageSize,
    }),
    prisma.employeeProfile.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

export async function getEmployee(actor: Actor, id: string) {
  await assertPayrollAccess(actor);
  const row = await prisma.employeeProfile.findUnique({
    where: { id },
    include: {
      ...employeeInclude,
      compensationProfiles: {
        orderBy: { effectiveFrom: "desc" },
        include: { components: { orderBy: { sortOrder: "asc" } } },
      },
      advances: { orderBy: { createdAt: "desc" }, take: 20 },
    },
  });
  if (!row) throw new PayrollServiceError("Not found", "NOT_FOUND");
  return row;
}

export async function createEmployee(actor: Actor, raw: unknown) {
  await assertManageEmployees(actor);
  const parsed = employeeProfileCreateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  const user = await prisma.user.findUnique({
    where: { id: data.userId },
    select: { id: true, role: true },
  });
  if (!user) throw new PayrollServiceError("User not found", "NOT_FOUND");
  if (
    user.role === "EXTERNAL_USER" ||
    user.role === "COLLABORATING_ENGINEER"
  ) {
    throw new PayrollServiceError(
      "External portal users cannot be payroll employees",
      "VALIDATION",
    );
  }

  if (data.departmentId) {
    const dept = await prisma.department.findUnique({
      where: { id: data.departmentId },
      select: { id: true },
    });
    if (!dept) throw new PayrollServiceError("Department not found", "NOT_FOUND");
  }

  try {
    return await prisma.employeeProfile.create({
      data: {
        userId: data.userId,
        employeeNumber: data.employeeNumber,
        departmentId: data.departmentId ?? null,
        hireDate: parseOptionalDate(data.hireDate),
        terminationDate: parseOptionalDate(data.terminationDate),
        bankAccountMasked: data.bankAccountMasked ?? null,
        isPayrollActive: data.isPayrollActive ?? true,
        notes: data.notes ?? null,
      },
      include: employeeInclude,
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new PayrollServiceError("Employee already exists", "CONFLICT");
    }
    throw error;
  }
}

export async function updateEmployee(actor: Actor, id: string, raw: unknown) {
  await assertManageEmployees(actor);
  const parsed = employeeProfileUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid input", "VALIDATION");
  }
  const existing = await prisma.employeeProfile.findUnique({ where: { id } });
  if (!existing) throw new PayrollServiceError("Not found", "NOT_FOUND");

  const data = parsed.data;
  if (data.departmentId) {
    const dept = await prisma.department.findUnique({
      where: { id: data.departmentId },
      select: { id: true },
    });
    if (!dept) throw new PayrollServiceError("Department not found", "NOT_FOUND");
  }

  try {
    return await prisma.employeeProfile.update({
      where: { id },
      data: {
        ...(data.employeeNumber !== undefined
          ? { employeeNumber: data.employeeNumber }
          : {}),
        ...(data.departmentId !== undefined
          ? { departmentId: data.departmentId }
          : {}),
        ...(data.hireDate !== undefined
          ? { hireDate: parseOptionalDate(data.hireDate) }
          : {}),
        ...(data.terminationDate !== undefined
          ? { terminationDate: parseOptionalDate(data.terminationDate) }
          : {}),
        ...(data.bankAccountMasked !== undefined
          ? { bankAccountMasked: data.bankAccountMasked }
          : {}),
        ...(data.isPayrollActive !== undefined
          ? { isPayrollActive: data.isPayrollActive }
          : {}),
        ...(data.notes !== undefined ? { notes: data.notes } : {}),
      },
      include: employeeInclude,
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new PayrollServiceError("Employee number conflict", "CONFLICT");
    }
    throw error;
  }
}

/** Staff users eligible to become payroll employees (no profile yet). */
export async function listEligibleUsers(actor: Actor) {
  await assertManageEmployees(actor);
  return prisma.user.findMany({
    where: {
      isActive: true,
      role: { notIn: ["EXTERNAL_USER", "COLLABORATING_ENGINEER"] },
      employeeProfile: null,
    },
    select: { id: true, name: true, mobile: true, role: true },
    orderBy: { name: "asc" },
  });
}
