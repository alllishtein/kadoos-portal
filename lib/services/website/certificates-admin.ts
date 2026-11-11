/**
 * Certificates catalog admin — edits the `catalog` section of the
 * `certificates` WebsitePage (no dedicated model).
 */

import { z } from "zod";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  websiteCertificates,
  type CertificateItem,
} from "@/lib/website/certificates-content";

import { WebsiteServiceError } from "./errors";
import { upsertWebsiteSection } from "./pages/mutations";
import { assertWebsiteCmsAccess } from "./permissions";
import { notDeleted } from "./repository";

export const CERTIFICATES_PAGE_SLUG = "certificates";
const CATALOG_KEY = "catalog";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((value) => (value ? value : null));

export const certificateItemSchema = z.object({
  id: z.string().trim().min(1).max(64),
  slug: z.string().trim().min(1).max(120),
  code: z.string().trim().max(40).default(""),
  title: z.string().trim().min(1).max(200),
  issuer: z.string().trim().max(200).default(""),
  yearLabel: z.string().trim().max(40).default(""),
  summary: z.string().trim().max(1000).default(""),
  thumbnailLabel: z.string().trim().max(120).default("نمای گواهی"),
  mediaId: optionalText(64),
  downloadHref: optionalText(500),
  groupId: optionalText(64),
});

export const certificatesCatalogSchema = z.object({
  items: z.array(certificateItemSchema).max(200),
});

export type CertificateAdminItem = z.infer<typeof certificateItemSchema>;

function toAdminItem(raw: unknown): CertificateAdminItem | null {
  const parsed = certificateItemSchema.safeParse(raw);
  return parsed.success ? parsed.data : null;
}

function readCatalogItems(data: unknown): unknown[] | null {
  if (Array.isArray(data)) return data;
  if (
    data &&
    typeof data === "object" &&
    Array.isArray((data as { items?: unknown }).items)
  ) {
    return (data as { items: unknown[] }).items;
  }
  return null;
}

export async function getCertificatesAdmin(actor: Actor) {
  await assertWebsiteCmsAccess(actor);
  const page = await prisma.websitePage.findFirst({
    where: { slug: CERTIFICATES_PAGE_SLUG, ...notDeleted },
    select: {
      id: true,
      status: true,
      sections: {
        where: { key: CATALOG_KEY },
        select: { data: true },
      },
    },
  });

  const cmsItems = page?.sections[0]
    ? readCatalogItems(page.sections[0].data)
    : null;
  const source: CertificateItem[] | unknown[] = cmsItems ?? websiteCertificates;

  return {
    pageId: page?.id ?? null,
    pageStatus: page?.status ?? null,
    fromCms: cmsItems !== null,
    items: source
      .map(toAdminItem)
      .filter((item): item is CertificateAdminItem => item !== null),
  };
}

export async function saveCertificatesCatalog(actor: Actor, raw: unknown) {
  await assertWebsiteCmsAccess(actor);
  const parsed = certificatesCatalogSchema.safeParse(raw);
  if (!parsed.success) {
    throw new WebsiteServiceError("Invalid input", "VALIDATION");
  }

  const mediaIds = parsed.data.items
    .map((item) => item.mediaId)
    .filter((id): id is string => Boolean(id));
  if (mediaIds.length > 0) {
    const found = await prisma.websiteMedia.count({
      where: { id: { in: mediaIds }, deletedAt: null },
    });
    if (found !== new Set(mediaIds).size) {
      throw new WebsiteServiceError("Media not found", "VALIDATION");
    }
  }

  // Built-in marketing slug `certificates` is reserved for custom-page create
  // via upsertWebsitePage — create/resurrect the CMS backing row here directly
  // (same pattern as bootstrapWebsiteCms).
  let page = await prisma.websitePage.findFirst({
    where: { slug: CERTIFICATES_PAGE_SLUG, ...notDeleted },
    select: { id: true },
  });
  if (!page) {
    const soft = await prisma.websitePage.findFirst({
      where: { slug: CERTIFICATES_PAGE_SLUG },
      select: { id: true },
    });
    if (soft) {
      page = await prisma.websitePage.update({
        where: { id: soft.id },
        data: {
          deletedAt: null,
          title: "گواهینامه‌ها",
          pageKind: "SYSTEM",
          status: "PUBLISHED",
          publishedAt: new Date(),
        },
        select: { id: true },
      });
    } else {
      page = await prisma.websitePage.create({
        data: {
          slug: CERTIFICATES_PAGE_SLUG,
          title: "گواهینامه‌ها",
          pageKind: "SYSTEM",
          status: "PUBLISHED",
          publishedAt: new Date(),
          sortOrder: 8,
        },
        select: { id: true },
      });
    }
  }

  await upsertWebsiteSection(actor, {
    pageId: page.id,
    key: CATALOG_KEY,
    title: "فهرست گواهینامه‌ها",
    sortOrder: 3,
    isVisible: true,
    data: { items: parsed.data.items },
  });

  return getCertificatesAdmin(actor);
}
