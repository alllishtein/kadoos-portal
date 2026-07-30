import type { Prisma, WebsiteMenuLocation } from "@prisma/client";
import { revalidateTag } from "next/cache";

import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  websiteFormUpsertSchema,
  websiteMenuItemUpsertSchema,
  websiteRedirectUpsertSchema,
  websiteSeoUpsertSchema,
  websiteSettingUpsertSchema,
} from "@/lib/validations/website";

import { WebsiteServiceError } from "../errors";
import { assertWebsiteCmsAccess } from "../permissions";
import { WEBSITE_REDIRECTS_TAG } from "../public/redirects";
import { menuDetailInclude, notDeleted, softDeletedSlug } from "../repository";

export {
  listWebsiteSettings,
  listWebsiteMenus,
  listWebsiteRedirects,
  listWebsiteForms,
  listWebsiteSeo,
  getWebsiteMenuByLocation,
} from "./queries";

export async function upsertWebsiteSetting(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  const parsed = websiteSettingUpsertSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  return prisma.$transaction(async (tx) => {
    const setting = await tx.websiteSetting.upsert({
      where: { key: data.key },
      create: { key: data.key, value: data.value as Prisma.InputJsonValue },
      update: { value: data.value as Prisma.InputJsonValue },
    });
    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "SETTING_UPSERTED",
      entityType: "WebsiteSetting",
      entityId: setting.id,
      actorId: actor.id,
      metadata: { key: setting.key },
    });
    return setting;
  });
}

export async function upsertWebsiteSeo(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  const parsed = websiteSeoUpsertSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;
  if (!data.pageId && !data.postId) {
    throw new WebsiteServiceError("pageId or postId required", "VALIDATION");
  }
  if (data.pageId && data.postId) {
    throw new WebsiteServiceError("Provide only one of pageId/postId", "VALIDATION");
  }

  return prisma.$transaction(async (tx) => {
    const existing = data.pageId
      ? await tx.websiteSeo.findUnique({ where: { pageId: data.pageId } })
      : await tx.websiteSeo.findUnique({ where: { postId: data.postId! } });

    const payload = {
      locale: data.locale,
      metaTitle: data.metaTitle ?? null,
      metaDescription: data.metaDescription ?? null,
      ogTitle: data.ogTitle ?? null,
      ogDescription: data.ogDescription ?? null,
      twitterTitle: data.twitterTitle ?? null,
      twitterDescription: data.twitterDescription ?? null,
      canonicalPath: data.canonicalPath ?? null,
      robotsIndex: data.robotsIndex,
      robotsFollow: data.robotsFollow,
      jsonLd: (data.jsonLd ?? null) as Prisma.InputJsonValue,
      sitemapInclude: data.sitemapInclude,
    };

    const seo = existing
      ? await tx.websiteSeo.update({ where: { id: existing.id }, data: payload })
      : await tx.websiteSeo.create({
          data: {
            ...payload,
            pageId: data.pageId ?? null,
            postId: data.postId ?? null,
          },
        });

    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "SEO_UPSERTED",
      entityType: data.pageId ? "WebsitePage" : "WebsitePost",
      entityId: data.pageId ?? data.postId!,
      actorId: actor.id,
    });

    return seo;
  });
}

export async function ensureWebsiteMenu(
  actor: Actor,
  location: WebsiteMenuLocation,
  title: string,
) {
  await assertWebsiteCmsAccess(actor);
  return prisma.websiteMenu.upsert({
    where: { location },
    create: { location, title },
    update: { title },
    include: menuDetailInclude,
  });
}

export async function upsertWebsiteMenuItem(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  const parsed = websiteMenuItemUpsertSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  return prisma.$transaction(async (tx) => {
    const item = data.id
      ? await tx.websiteMenuItem.update({
          where: { id: data.id },
          data: {
            parentId: data.parentId ?? null,
            label: data.label,
            href: data.href,
            sortOrder: data.sortOrder,
            isExternal: data.isExternal,
            isVisible: data.isVisible,
            deletedAt: null,
          },
        })
      : await tx.websiteMenuItem.create({
          data: {
            menuId: data.menuId,
            parentId: data.parentId ?? null,
            label: data.label,
            href: data.href,
            sortOrder: data.sortOrder,
            isExternal: data.isExternal,
            isVisible: data.isVisible,
          },
        });

    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "MENU_UPSERTED",
      entityType: "WebsiteMenu",
      entityId: data.menuId,
      actorId: actor.id,
      metadata: { itemId: item.id, label: item.label },
    });

    return item;
  });
}

export async function softDeleteWebsiteMenuItem(actor: Actor, id: string) {
  await assertWebsiteCmsAccess(actor);
  const existing = await prisma.websiteMenuItem.findFirst({
    where: { id, ...notDeleted },
  });
  if (!existing) {
    throw new WebsiteServiceError("Menu item not found", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    await tx.websiteMenuItem.update({
      where: { id },
      data: { deletedAt: new Date(), isVisible: false },
    });
    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "MENU_ITEM_DELETED",
      entityType: "WebsiteMenu",
      entityId: existing.menuId,
      actorId: actor.id,
      metadata: { itemId: id },
    });
    return { id };
  });
}

export async function upsertWebsiteRedirect(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  const parsed = websiteRedirectUpsertSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  return prisma.$transaction(async (tx) => {
    const redirect = data.id
      ? await tx.websiteRedirect.update({
          where: { id: data.id },
          data: {
            fromPath: data.fromPath,
            toPath: data.toPath,
            statusCode: data.statusCode,
            isActive: data.isActive,
            deletedAt: null,
          },
        })
      : await tx.websiteRedirect.upsert({
          where: { fromPath: data.fromPath },
          create: {
            fromPath: data.fromPath,
            toPath: data.toPath,
            statusCode: data.statusCode,
            isActive: data.isActive,
          },
          update: {
            toPath: data.toPath,
            statusCode: data.statusCode,
            isActive: data.isActive,
            deletedAt: null,
          },
        });

    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "REDIRECT_UPSERTED",
      entityType: "WebsiteRedirect",
      entityId: redirect.id,
      actorId: actor.id,
      metadata: { fromPath: redirect.fromPath, toPath: redirect.toPath },
    });

    return redirect;
  }).then((redirect) => {
    revalidateTag(WEBSITE_REDIRECTS_TAG, { expire: 0 });
    return redirect;
  });
}

export async function softDeleteWebsiteRedirect(actor: Actor, id: string) {
  await assertWebsiteCmsAccess(actor);
  const existing = await prisma.websiteRedirect.findFirst({
    where: { id, ...notDeleted },
  });
  if (!existing) {
    throw new WebsiteServiceError("Redirect not found", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    await tx.websiteRedirect.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
        fromPath: `/__deleted__/${id}${existing.fromPath}`.slice(0, 400),
      },
    });
    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "REDIRECT_DELETED",
      entityType: "WebsiteRedirect",
      entityId: id,
      actorId: actor.id,
      metadata: { fromPath: existing.fromPath },
    });
    return { id };
  }).then((result) => {
    revalidateTag(WEBSITE_REDIRECTS_TAG, { expire: 0 });
    return result;
  });
}

export async function upsertWebsiteForm(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  const parsed = websiteFormUpsertSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }
  const data = parsed.data;

  return prisma.$transaction(async (tx) => {
    const form = data.id
      ? await tx.websiteForm.update({
          where: { id: data.id },
          data: {
            kind: data.kind,
            slug: data.slug,
            title: data.title,
            description: data.description ?? null,
            fields: data.fields as Prisma.InputJsonValue,
            isActive: data.isActive,
            thankYouPath: data.thankYouPath ?? null,
            webhookUrl: data.webhookUrl || null,
            createTicket: data.createTicket,
            deletedAt: null,
          },
        })
      : await tx.websiteForm.upsert({
          where: { slug: data.slug },
          create: {
            kind: data.kind,
            slug: data.slug,
            title: data.title,
            description: data.description ?? null,
            fields: data.fields as Prisma.InputJsonValue,
            isActive: data.isActive,
            thankYouPath: data.thankYouPath ?? null,
            webhookUrl: data.webhookUrl || null,
            createTicket: data.createTicket,
          },
          update: {
            kind: data.kind,
            title: data.title,
            description: data.description ?? null,
            fields: data.fields as Prisma.InputJsonValue,
            isActive: data.isActive,
            thankYouPath: data.thankYouPath ?? null,
            webhookUrl: data.webhookUrl || null,
            createTicket: data.createTicket,
            deletedAt: null,
          },
        });

    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "FORM_UPSERTED",
      entityType: "WebsiteForm",
      entityId: form.id,
      actorId: actor.id,
      metadata: { slug: form.slug, kind: form.kind },
    });

    return form;
  });
}

export async function softDeleteWebsiteForm(actor: Actor, id: string) {
  await assertWebsiteCmsAccess(actor);
  const existing = await prisma.websiteForm.findFirst({
    where: { id, ...notDeleted },
  });
  if (!existing) {
    throw new WebsiteServiceError("Form not found", "NOT_FOUND");
  }

  return prisma.$transaction(async (tx) => {
    await tx.websiteForm.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
        slug: softDeletedSlug(existing.slug, id),
      },
    });
    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "FORM_DELETED",
      entityType: "WebsiteForm",
      entityId: id,
      actorId: actor.id,
      metadata: { slug: existing.slug },
    });
    return { id };
  });
}
