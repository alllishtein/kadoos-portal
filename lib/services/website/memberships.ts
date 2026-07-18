/**
 * Website CMS membership CRUD (Sprint 14).
 * Soft-links User.id — does not change ERP Role enum.
 */

import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { websiteCmsMembershipUpsertSchema } from "@/lib/validations/website";

import { WebsiteServiceError } from "./errors";
import {
  assertWebsiteCapability,
  capabilitiesForRole,
} from "./permissions";
import { notDeleted } from "./repository";

export async function listWebsiteCmsMemberships(actor: Actor) {
  await assertWebsiteCapability(actor, "MANAGE_MEMBERS");
  return prisma.websiteCmsMembership.findMany({
    where: notDeleted,
    orderBy: { createdAt: "desc" },
  });
}

export async function upsertWebsiteCmsMembership(actor: Actor, raw: unknown) {
  await assertWebsiteCapability(actor, "MANAGE_MEMBERS");
  const parsed = websiteCmsMembershipUpsertSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  const user = await prisma.user.findFirst({
    where: { id: data.userId, isActive: true },
    select: { id: true, name: true, mobile: true, role: true },
  });
  if (!user) {
    throw new WebsiteServiceError("User not found", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    const membership = await tx.websiteCmsMembership.upsert({
      where: { userId: data.userId },
      create: {
        userId: data.userId,
        role: data.role,
        isActive: data.isActive,
      },
      update: {
        role: data.role,
        isActive: data.isActive,
        deletedAt: null,
      },
    });

    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "CMS_MEMBERSHIP_UPSERTED",
      entityType: "WebsiteSetting",
      entityId: membership.id,
      actorId: actor.id,
      metadata: {
        userId: membership.userId,
        role: membership.role,
        capabilities: capabilitiesForRole(membership.role),
      },
    });

    return membership;
  });
}

export async function softDeleteWebsiteCmsMembership(
  actor: Actor,
  id: string,
) {
  await assertWebsiteCapability(actor, "MANAGE_MEMBERS");
  const existing = await prisma.websiteCmsMembership.findFirst({
    where: { id, ...notDeleted },
  });
  if (!existing) {
    throw new WebsiteServiceError("Membership not found", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    await tx.websiteCmsMembership.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "CMS_MEMBERSHIP_DELETED",
      entityType: "WebsiteSetting",
      entityId: id,
      actorId: actor.id,
      metadata: { userId: existing.userId },
    });
    return { id };
  });
}

export async function searchUsersForWebsiteMembership(
  actor: Actor,
  q: string,
) {
  await assertWebsiteCapability(actor, "MANAGE_MEMBERS");
  const needle = q.trim();
  if (needle.length < 2) return [];

  const where: Prisma.UserWhereInput = {
    isActive: true,
    OR: [
      { name: { contains: needle, mode: "insensitive" } },
      { mobile: { contains: needle } },
      { email: { contains: needle, mode: "insensitive" } },
    ],
  };

  return prisma.user.findMany({
    where,
    select: { id: true, name: true, mobile: true, role: true, email: true },
    take: 20,
    orderBy: { name: "asc" },
  });
}
