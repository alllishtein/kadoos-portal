import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { assertCrmAdminAccess } from "@/lib/services/crm-admin/permissions";

export type DashboardOrganizationOverview = {
  totalCompanies: number;
  activeCompanies: number;
  totalProjects: number;
  activeProjects: number;
  assignedEmployees: number;
};

export async function getDashboardOrganizationOverview(
  actor: Actor,
): Promise<DashboardOrganizationOverview> {
  await assertCrmAdminAccess(actor);

  const [
    totalCompanies,
    activeCompanies,
    totalProjects,
    activeProjects,
    assignedUsers,
  ] = await prisma.$transaction([
    prisma.company.count(),
    prisma.company.count({ where: { isActive: true } }),
    prisma.project.count(),
    prisma.project.count({ where: { isActive: true } }),
    prisma.projectAssignment.groupBy({
      by: ["userId"],
      orderBy: { userId: "asc" },
      _count: { _all: true },
    }),
  ]);

  return {
    totalCompanies,
    activeCompanies,
    totalProjects,
    activeProjects,
    assignedEmployees: assignedUsers.length,
  };
}
