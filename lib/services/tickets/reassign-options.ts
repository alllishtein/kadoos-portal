import { prisma } from "@/lib/db/prisma";

export type TicketReassignDepartment = {
  id: string;
  nameFa: string;
};

export type TicketReassignOperator = {
  userId: string;
  departmentId: string;
  name: string | null;
  mobile: string;
};

export async function listTicketReassignOptions(): Promise<{
  departments: TicketReassignDepartment[];
  operators: TicketReassignOperator[];
}> {
  const [departments, rows] = await Promise.all([
    prisma.department.findMany({
      orderBy: { slug: "asc" },
      select: { id: true, nameFa: true },
    }),
    prisma.departmentOperator.findMany({
      where: { user: { isActive: true } },
      include: {
        user: { select: { id: true, name: true, mobile: true } },
      },
      orderBy: { userId: "asc" },
    }),
  ]);

  return {
    departments,
    operators: rows.map((row) => ({
      userId: row.userId,
      departmentId: row.departmentId,
      name: row.user.name,
      mobile: row.user.mobile,
    })),
  };
}
