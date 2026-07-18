import type { WebsiteMenuLocation } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { assertWebsiteCmsAccess } from "../permissions";
import { menuDetailInclude, notDeleted } from "../repository";

export async function listWebsiteSettings(actor: Actor) {
  await assertWebsiteCmsAccess(actor);
  return prisma.websiteSetting.findMany({ orderBy: { key: "asc" } });
}

export async function listWebsiteMenus(actor: Actor) {
  await assertWebsiteCmsAccess(actor);
  return prisma.websiteMenu.findMany({
    include: menuDetailInclude,
    orderBy: { location: "asc" },
  });
}

export async function getWebsiteMenuByLocation(
  actor: Actor,
  location: WebsiteMenuLocation,
) {
  await assertWebsiteCmsAccess(actor);
  return prisma.websiteMenu.findUnique({
    where: { location },
    include: menuDetailInclude,
  });
}

export async function listWebsiteRedirects(
  actor: Actor,
  input?: { includeDeleted?: boolean },
) {
  await assertWebsiteCmsAccess(actor);
  return prisma.websiteRedirect.findMany({
    where: input?.includeDeleted ? undefined : notDeleted,
    orderBy: { fromPath: "asc" },
  });
}

export async function listWebsiteForms(
  actor: Actor,
  input?: { includeDeleted?: boolean },
) {
  await assertWebsiteCmsAccess(actor);
  return prisma.websiteForm.findMany({
    where: input?.includeDeleted ? undefined : notDeleted,
    orderBy: { title: "asc" },
  });
}

export async function listWebsiteSeo(actor: Actor) {
  await assertWebsiteCmsAccess(actor);
  return prisma.websiteSeo.findMany({
    orderBy: { updatedAt: "desc" },
    take: 100,
  });
}
