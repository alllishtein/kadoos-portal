import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { projectListQuerySchema } from "@/lib/validations/organizations";
import { CrmAdminServiceError } from "../errors";
import { assertCrmAdminAccess } from "../permissions";
import { findProjectById, projectListSelect } from "./repository";

export async function listProjects(actor: Actor, raw: unknown) {
  await assertCrmAdminAccess(actor);
  const parsed = projectListQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new CrmAdminServiceError("Invalid query", "VALIDATION");
  }

  const { page, pageSize, q, companyId, isActive } = parsed.data;
  const skip = (page - 1) * pageSize;
  const where: Prisma.ProjectWhereInput = {
    ...(companyId ? { companyId } : {}),
    ...(isActive === "true"
      ? { isActive: true }
      : isActive === "false"
        ? { isActive: false }
        : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { code: { contains: q, mode: "insensitive" } },
            { caseNumber: { contains: q, mode: "insensitive" } },
            { zone: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.project.findMany({
      where,
      select: projectListSelect,
      orderBy: [{ name: "asc" }],
      skip,
      take: pageSize,
    }),
    prisma.project.count({ where }),
  ]);

  return { items, total, page, pageSize };
}

export async function getProject(actor: Actor, id: string) {
  await assertCrmAdminAccess(actor);
  const project = await findProjectById(prisma, id);
  if (!project) {
    throw new CrmAdminServiceError("Project not found", "NOT_FOUND");
  }
  return project;
}
