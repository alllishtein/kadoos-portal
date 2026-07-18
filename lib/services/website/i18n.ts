/**
 * Multi-language CMS infrastructure (Sprint 14).
 * Locale catalog + translation group helpers — CMS-ready, default fa.
 */

import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  websiteLocaleUpsertSchema,
  websiteTranslationLinkSchema,
} from "@/lib/validations/website";

import { WebsiteServiceError } from "./errors";
import { assertWebsiteCapability, assertWebsiteCmsAccess } from "./permissions";
import { notDeleted } from "./repository";

export const DEFAULT_LOCALE = "fa";

export async function listWebsiteLocales(activeOnly = false) {
  return prisma.websiteLocale.findMany({
    where: activeOnly ? { isActive: true } : undefined,
    orderBy: [{ sortOrder: "asc" }, { code: "asc" }],
  });
}

export async function getDefaultLocaleCode(): Promise<string> {
  const row = await prisma.websiteLocale.findFirst({
    where: { isDefault: true, isActive: true },
    select: { code: true },
  });
  return row?.code ?? DEFAULT_LOCALE;
}

export async function resolveActiveLocale(code?: string | null): Promise<string> {
  const requested = (code ?? "").trim() || (await getDefaultLocaleCode());
  const row = await prisma.websiteLocale.findFirst({
    where: { code: requested, isActive: true },
    select: { code: true },
  });
  if (row) return row.code;
  return getDefaultLocaleCode();
}

export async function upsertWebsiteLocale(actor: Actor, raw: unknown) {
  await assertWebsiteCapability(actor, "MANAGE_SETTINGS");
  const parsed = websiteLocaleUpsertSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  return prisma.$transaction(async (tx) => {
    if (data.isDefault) {
      await tx.websiteLocale.updateMany({
        where: { isDefault: true },
        data: { isDefault: false },
      });
    }

    const locale = data.id
      ? await tx.websiteLocale.update({
          where: { id: data.id },
          data: {
            code: data.code,
            name: data.name,
            direction: data.direction,
            isDefault: data.isDefault,
            isActive: data.isActive,
            sortOrder: data.sortOrder,
          },
        })
      : await tx.websiteLocale.upsert({
          where: { code: data.code },
          create: {
            code: data.code,
            name: data.name,
            direction: data.direction,
            isDefault: data.isDefault,
            isActive: data.isActive,
            sortOrder: data.sortOrder,
          },
          update: {
            name: data.name,
            direction: data.direction,
            isDefault: data.isDefault,
            isActive: data.isActive,
            sortOrder: data.sortOrder,
          },
        });

    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "LOCALE_UPSERTED",
      entityType: "WebsiteSetting",
      entityId: locale.id,
      actorId: actor.id,
      metadata: { code: locale.code },
    });

    return locale;
  });
}

/** Link page/post variants under one translation group. */
export async function linkWebsiteTranslations(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  await assertWebsiteCapability(actor, "EDIT");
  const parsed = websiteTranslationLinkSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;
  const groupId = data.translationGroupId ?? `tg_${Date.now().toString(36)}`;

  if (data.pageIds?.length) {
    await prisma.websitePage.updateMany({
      where: { id: { in: data.pageIds }, ...notDeleted },
      data: { translationGroupId: groupId },
    });
  }
  if (data.postIds?.length) {
    await prisma.websitePost.updateMany({
      where: { id: { in: data.postIds }, ...notDeleted },
      data: { translationGroupId: groupId },
    });
  }

  return { translationGroupId: groupId };
}

export async function listPageTranslations(translationGroupId: string) {
  return prisma.websitePage.findMany({
    where: { translationGroupId, ...notDeleted },
    select: {
      id: true,
      slug: true,
      title: true,
      locale: true,
      status: true,
    },
    orderBy: { locale: "asc" },
  });
}

export async function listPostTranslations(translationGroupId: string) {
  return prisma.websitePost.findMany({
    where: { translationGroupId, ...notDeleted },
    select: {
      id: true,
      kind: true,
      slug: true,
      title: true,
      locale: true,
      status: true,
    },
    orderBy: { locale: "asc" },
  });
}
