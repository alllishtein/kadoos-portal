import { z } from "zod";

export const websitePublishStatusSchema = z.enum([
  "DRAFT",
  "IN_REVIEW",
  "APPROVED",
  "SCHEDULED",
  "PUBLISHED",
  "ARCHIVED",
]);

export const websitePostKindSchema = z.enum(["BLOG", "NEWS"]);

export const websiteLocaleSchema = z
  .string()
  .trim()
  .min(2)
  .max(10)
  .default("fa");

export const websiteSlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug");

export const websitePostCreateSchema = z.object({
  kind: websitePostKindSchema,
  slug: websiteSlugSchema,
  title: z.string().trim().min(1).max(240),
  summary: z.string().trim().min(1).max(2000),
  body: z.array(z.string().trim().min(1)).min(1),
  status: websitePublishStatusSchema.default("DRAFT"),
  locale: websiteLocaleSchema,
  translationGroupId: z.string().trim().min(1).max(64).optional().nullable(),
  featured: z.boolean().default(false),
  publishedAt: z.coerce.date().optional().nullable(),
  scheduledAt: z.coerce.date().optional().nullable(),
  expiresAt: z.coerce.date().optional().nullable(),
  coverLabel: z.string().trim().max(200).optional().nullable(),
  coverMediaId: z.string().cuid().optional().nullable(),
  authorId: z.string().cuid().optional().nullable(),
  categoryId: z.string().cuid().optional().nullable(),
  tagTitles: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
  relatedSlugs: z.array(websiteSlugSchema).max(10).default([]),
});

export const websitePostUpdateSchema = websitePostCreateSchema
  .partial()
  .extend({
    id: z.string().cuid(),
  });

export const websitePostPublishSchema = z.object({
  id: z.string().cuid(),
  status: websitePublishStatusSchema,
  publishedAt: z.coerce.date().optional().nullable(),
  scheduledAt: z.coerce.date().optional().nullable(),
  expiresAt: z.coerce.date().optional().nullable(),
});

export const websitePageUpsertSchema = z.object({
  slug: websiteSlugSchema,
  title: z.string().trim().min(1).max(200),
  pageKind: z.enum(["SYSTEM", "LANDING"]).default("SYSTEM"),
  status: websitePublishStatusSchema.default("DRAFT"),
  locale: websiteLocaleSchema,
  translationGroupId: z.string().trim().min(1).max(64).optional().nullable(),
  sortOrder: z.number().int().min(0).default(0),
  campaignId: z.string().cuid().optional().nullable(),
  publishedAt: z.coerce.date().optional().nullable(),
  scheduledAt: z.coerce.date().optional().nullable(),
  expiresAt: z.coerce.date().optional().nullable(),
});

export const websiteSectionUpsertSchema = z.object({
  pageId: z.string().cuid(),
  key: z.string().trim().min(1).max(80),
  title: z.string().trim().max(200).optional().nullable(),
  sortOrder: z.number().int().min(0).default(0),
  isVisible: z.boolean().default(true),
  /** Section JSON payload — object or array (items catalogs). */
  data: z.union([z.record(z.string(), z.unknown()), z.array(z.unknown())]),
});

export const websiteSeoUpsertSchema = z.object({
  pageId: z.string().cuid().optional().nullable(),
  postId: z.string().cuid().optional().nullable(),
  locale: websiteLocaleSchema,
  metaTitle: z.string().trim().max(200).optional().nullable(),
  metaDescription: z.string().trim().max(500).optional().nullable(),
  ogTitle: z.string().trim().max(200).optional().nullable(),
  ogDescription: z.string().trim().max(500).optional().nullable(),
  twitterTitle: z.string().trim().max(200).optional().nullable(),
  twitterDescription: z.string().trim().max(500).optional().nullable(),
  canonicalPath: z.string().trim().max(300).optional().nullable(),
  robotsIndex: z.boolean().default(true),
  robotsFollow: z.boolean().default(true),
  jsonLd: z.unknown().optional().nullable(),
  sitemapInclude: z.boolean().default(true),
});

export const websiteSettingUpsertSchema = z.object({
  key: z.string().trim().min(1).max(120),
  value: z.unknown(),
});

export const websiteRedirectUpsertSchema = z.object({
  id: z.string().cuid().optional(),
  fromPath: z.string().trim().min(1).max(400),
  toPath: z.string().trim().min(1).max(400),
  statusCode: z.number().int().refine((n) => [301, 302, 307, 308].includes(n), {
    message: "Invalid redirect status",
  }),
  isActive: z.boolean().default(true),
});

export const websiteMenuItemUpsertSchema = z.object({
  id: z.string().cuid().optional(),
  menuId: z.string().cuid(),
  parentId: z.string().cuid().optional().nullable(),
  label: z.string().trim().min(1).max(120),
  href: z.string().trim().min(1).max(400),
  sortOrder: z.number().int().min(0).default(0),
  isExternal: z.boolean().default(false),
  isVisible: z.boolean().default(true),
});

export const websiteMediaCreateSchema = z.object({
  kind: z.enum(["IMAGE", "DOCUMENT", "VIDEO", "OTHER"]).default("IMAGE"),
  filename: z.string().trim().min(1).max(255),
  storagePath: z.string().trim().min(1).max(500),
  mimeType: z.string().trim().min(1).max(120),
  sizeBytes: z.number().int().min(0),
  altText: z.string().trim().max(300).optional().nullable(),
  caption: z.string().trim().max(500).optional().nullable(),
  folder: z.string().trim().max(200).default("/"),
  width: z.number().int().positive().optional().nullable(),
  height: z.number().int().positive().optional().nullable(),
});

export const websiteMediaUpdateSchema = z.object({
  id: z.string().cuid(),
  altText: z.string().trim().max(300).optional().nullable(),
  caption: z.string().trim().max(500).optional().nullable(),
  folder: z.string().trim().max(200).optional(),
  tagTitles: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
});

export const websiteFormFieldSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-zA-Z][a-zA-Z0-9_]*$/, "Invalid field name"),
  label: z.string().trim().min(1).max(120),
  type: z.enum([
    "text",
    "email",
    "tel",
    "textarea",
    "select",
    "checkbox",
    "number",
    "url",
  ]),
  required: z.boolean().default(false),
  placeholder: z.string().trim().max(200).optional(),
  options: z.array(z.string().trim().min(1).max(120)).max(50).optional(),
  helpText: z.string().trim().max(300).optional(),
});

export const websiteFormUpsertSchema = z.object({
  id: z.string().cuid().optional(),
  kind: z.enum(["CONTACT", "NEWSLETTER", "INQUIRY", "CUSTOM"]),
  slug: websiteSlugSchema,
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(1000).optional().nullable(),
  fields: z.array(z.record(z.string(), z.unknown())).max(40).default([]),
  isActive: z.boolean().default(true),
  thankYouPath: z.string().trim().max(300).optional().nullable(),
  webhookUrl: z.string().trim().url().max(500).optional().nullable().or(z.literal("")),
  createTicket: z.boolean().default(false),
});

export const websiteLocaleUpsertSchema = z.object({
  id: z.string().cuid().optional(),
  code: z
    .string()
    .trim()
    .min(2)
    .max(10)
    .regex(/^[a-z]{2}(-[A-Z]{2})?$/, "Invalid locale code"),
  name: z.string().trim().min(1).max(80),
  direction: z.enum(["rtl", "ltr"]).default("rtl"),
  isDefault: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export const websiteTranslationLinkSchema = z
  .object({
    translationGroupId: z.string().trim().min(1).max(64).optional().nullable(),
    pageIds: z.array(z.string().cuid()).max(20).optional(),
    postIds: z.array(z.string().cuid()).max(20).optional(),
  })
  .refine((v) => Boolean(v.pageIds?.length || v.postIds?.length), {
    message: "pageIds or postIds required",
  });

export const websiteCmsMembershipUpsertSchema = z.object({
  userId: z.string().cuid(),
  role: z.enum([
    "VIEWER",
    "EDITOR",
    "REVIEWER",
    "PUBLISHER",
    "WEBSITE_ADMIN",
  ]),
  isActive: z.boolean().default(true),
});

export const websiteAnnouncementUpsertSchema = z.object({
  id: z.string().cuid().optional(),
  slug: websiteSlugSchema,
  title: z.string().trim().min(1).max(200),
  body: z.string().trim().max(1000).optional().nullable(),
  href: z.string().trim().max(400).optional().nullable(),
  ctaLabel: z.string().trim().max(80).optional().nullable(),
  tone: z.enum(["info", "warn", "promo"]).default("info"),
  isSticky: z.boolean().default(true),
  isActive: z.boolean().default(true),
  locale: websiteLocaleSchema,
  startsAt: z.coerce.date().optional().nullable(),
  endsAt: z.coerce.date().optional().nullable(),
  sortOrder: z.number().int().min(0).default(0),
});

export const websiteFormSubmissionStatusSchema = z.enum([
  "NEW",
  "READ",
  "ARCHIVED",
]);

export const websiteFormSubmissionCreateSchema = z
  .object({
    formId: z.string().cuid().optional(),
    formSlug: websiteSlugSchema.optional(),
    locale: websiteLocaleSchema,
    payload: z.record(z.string(), z.unknown()),
    ipHash: z.string().trim().max(128).optional().nullable(),
    userAgent: z.string().trim().max(500).optional().nullable(),
  })
  .refine((v) => Boolean(v.formId || v.formSlug), {
    message: "formId or formSlug required",
  });

export const websiteFormSubmissionUpdateSchema = z.object({
  id: z.string().cuid(),
  status: websiteFormSubmissionStatusSchema.optional(),
});

export const websiteAuthorUpsertSchema = z.object({
  id: z.string().cuid().optional(),
  name: z.string().trim().min(1).max(120),
  bio: z.string().trim().max(1000).optional().nullable(),
  isActive: z.boolean().default(true),
});

export const websiteCategoryUpsertSchema = z.object({
  id: z.string().cuid().optional(),
  kind: websitePostKindSchema,
  slug: websiteSlugSchema,
  title: z.string().trim().min(1).max(120),
  locale: websiteLocaleSchema,
  sortOrder: z.number().int().min(0).default(0),
});

export const websiteIdSchema = z.object({
  id: z.string().cuid(),
});
