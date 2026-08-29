import { SiteVisitStatus } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  createSiteVisitSchema,
  updateSiteVisitSchema,
} from "@/lib/validations/operations";
import { OperationsServiceError } from "../errors";
import {
  assertInspectorCanAccessProject,
  assertSiteVisitAccess,
} from "../permissions";
import { appendSiteVisitEvent } from "./events";
import {
  expandVisitDisciplines,
  primaryVisitDiscipline,
} from "./disciplines";
import {
  createSiteVisitRecord,
  findSiteVisitById,
  findSiteVisitForMutation,
  updateSiteVisitRecord,
} from "./repository";
import { isSiteVisitTerminal } from "../transitions";

function parseOptionalDate(value: string | null | undefined): Date | null {
  if (value == null || value === "") return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    throw new OperationsServiceError("Invalid date", "VALIDATION");
  }
  return d;
}

export async function createSiteVisit(actor: Actor, raw: unknown) {
  await assertSiteVisitAccess(actor);
  const parsed = createSiteVisitSchema.safeParse(raw);
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid site visit", "VALIDATION");
  }
  const input = parsed.data;
  const status = input.status ?? SiteVisitStatus.SCHEDULED;
  if (
    status !== SiteVisitStatus.SCHEDULED &&
    status !== SiteVisitStatus.IN_PROGRESS
  ) {
    throw new OperationsServiceError(
      "New visits must start as SCHEDULED or IN_PROGRESS",
      "VALIDATION",
    );
  }

  await assertInspectorCanAccessProject(actor, input.projectId);

  const project = await prisma.project.findUnique({
    where: { id: input.projectId },
    select: { id: true, isActive: true },
  });
  if (!project || !project.isActive) {
    throw new OperationsServiceError("Project not found", "NOT_FOUND");
  }

  const disciplines = expandVisitDisciplines(input.disciplines);
  if (disciplines.length === 0) {
    throw new OperationsServiceError("disciplines required", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const row = await createSiteVisitRecord(tx, {
      projectId: input.projectId,
      discipline: primaryVisitDiscipline(disciplines),
      disciplines,
      status,
      scheduledAt: parseOptionalDate(input.scheduledAt),
      visitedAt: parseOptionalDate(input.visitedAt),
      summary: input.summary ?? null,
      createdById: actor.id,
    });

    await appendSiteVisitEvent(tx, {
      siteVisitId: row.id,
      actorId: actor.id,
      type: "CREATED",
      meta: { status: row.status, projectId: row.projectId },
    });

    return findSiteVisitById(tx, row.id);
  });
}

export async function updateSiteVisit(
  actor: Actor,
  siteVisitId: string,
  raw: unknown,
) {
  await assertSiteVisitAccess(actor);
  const parsed = updateSiteVisitSchema.safeParse(raw);
  if (!parsed.success) {
    throw new OperationsServiceError("Invalid site visit", "VALIDATION");
  }
  if (parsed.data.status !== undefined) {
    throw new OperationsServiceError(
      "Use transitionSiteVisitStatus to change status",
      "VALIDATION",
    );
  }

  return prisma.$transaction(async (tx) => {
    const existing = await findSiteVisitForMutation(tx, siteVisitId);
    if (!existing) {
      throw new OperationsServiceError("Not found", "NOT_FOUND");
    }
    await assertInspectorCanAccessProject(actor, existing.projectId, tx);
    if (isSiteVisitTerminal(existing.status)) {
      throw new OperationsServiceError(
        "Terminal visit cannot be updated",
        "VALIDATION",
      );
    }

    const input = parsed.data;
    if (input.projectId && input.projectId !== existing.projectId) {
      await assertInspectorCanAccessProject(actor, input.projectId, tx);
      const project = await tx.project.findUnique({
        where: { id: input.projectId },
        select: { id: true, isActive: true },
      });
      if (!project || !project.isActive) {
        throw new OperationsServiceError("Project not found", "NOT_FOUND");
      }
    }

    const disciplinePatch =
      input.disciplines !== undefined
        ? (() => {
            const disciplines = expandVisitDisciplines(input.disciplines);
            if (disciplines.length === 0) {
              throw new OperationsServiceError(
                "disciplines required",
                "VALIDATION",
              );
            }
            return {
              discipline: primaryVisitDiscipline(disciplines),
              disciplines,
            };
          })()
        : {};

    await updateSiteVisitRecord(tx, siteVisitId, {
      ...(input.projectId !== undefined ? { projectId: input.projectId } : {}),
      ...disciplinePatch,
      ...(input.scheduledAt !== undefined
        ? { scheduledAt: parseOptionalDate(input.scheduledAt) }
        : {}),
      ...(input.visitedAt !== undefined
        ? { visitedAt: parseOptionalDate(input.visitedAt) }
        : {}),
      ...(input.summary !== undefined ? { summary: input.summary } : {}),
    });

    await appendSiteVisitEvent(tx, {
      siteVisitId,
      actorId: actor.id,
      type: "UPDATED",
      meta: { fields: Object.keys(input) },
    });

    return findSiteVisitById(tx, siteVisitId);
  });
}

export async function getSiteVisit(actor: Actor, siteVisitId: string) {
  await assertSiteVisitAccess(actor);
  const row = await findSiteVisitById(prisma, siteVisitId);
  if (!row) {
    throw new OperationsServiceError("Not found", "NOT_FOUND");
  }
  await assertInspectorCanAccessProject(actor, row.projectId);
  return row;
}
