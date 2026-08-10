import { COMPANY_CONTACT_INFO_SETTING } from "@/lib/constants/company";
import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { appendGapAuditEvent } from "@/lib/services/audit/gap";
import type { Actor } from "@/lib/services/crm/visibility";
import { websiteBlogArticles } from "@/lib/website/blog-content";
import { websiteNewsArticles } from "@/lib/website/news-content";

import { MENU_ITEM_SEEDS, PAGE_SECTION_SEEDS } from "./content-seed";
import { assertWebsiteCmsAccess } from "./permissions";

const SYSTEM_PAGES: { slug: string; title: string; sortOrder: number }[] = [
  { slug: "home", title: "خانه", sortOrder: 0 },
  { slug: "about", title: "درباره ما", sortOrder: 1 },
  { slug: "services", title: "خدمات", sortOrder: 2 },
  { slug: "projects", title: "پروژه‌ها", sortOrder: 3 },
  { slug: "careers", title: "فرصت‌های همکاری", sortOrder: 4 },
  { slug: "contact", title: "تماس", sortOrder: 5 },
  { slug: "faq", title: "پرسش‌های متداول", sortOrder: 6 },
  { slug: "gallery", title: "گالری", sortOrder: 7 },
  { slug: "certificates", title: "گواهینامه‌ها", sortOrder: 8 },
  { slug: "downloads", title: "دانلودها", sortOrder: 9 },
  { slug: "blog", title: "وبلاگ", sortOrder: 10 },
  { slug: "news", title: "اخبار", sortOrder: 11 },
];

/** Pages published on bootstrap so public loaders can read CMS content. */
const PUBLISH_ON_BOOTSTRAP = new Set([
  "home",
  "about",
  "services",
  "projects",
  "careers",
  "contact",
  "faq",
  "gallery",
  "certificates",
  "downloads",
]);

const DEFAULT_SETTINGS: { key: string; value: Prisma.InputJsonValue }[] = [
  { key: "companyName", value: "گروه مهندسین کادوس" },
  { key: "footerCopyright", value: "© گروه مهندسین کادوس" },
  {
    key: "defaultSeo",
    value: {
      metaTitle: "گروه مهندسین کادوس",
      metaDescription:
        "وب‌سایت رسمی گروه مهندسین کادوس — خدمات مهندسی، پروژه‌ها و فرصت‌های همکاری.",
      logoUrl: "/brand/kadoos-logo.png",
      ogImage: "/og/default-og.png",
    },
  },
  { key: "socialLinks", value: {} },
  { key: "analyticsIds", value: {} },
  { key: "contactInfo", value: COMPANY_CONTACT_INFO_SETTING },
];

/**
 * Idempotent foundation bootstrap from static marketing content.
 * Does not overwrite existing published posts or existing section payloads.
 */
export async function bootstrapWebsiteCms(actor: Actor) {
  await assertWebsiteCmsAccess(actor);

  return prisma.$transaction(async (tx) => {
    for (const page of SYSTEM_PAGES) {
      const publish = PUBLISH_ON_BOOTSTRAP.has(page.slug);
      await tx.websitePage.upsert({
        where: { slug: page.slug },
        create: {
          slug: page.slug,
          title: page.title,
          sortOrder: page.sortOrder,
          status: publish ? "PUBLISHED" : "DRAFT",
          publishedAt: publish ? new Date() : null,
        },
        update: {
          title: page.title,
          sortOrder: page.sortOrder,
          ...(publish
            ? { status: "PUBLISHED" as const, publishedAt: new Date() }
            : {}),
        },
      });
    }

    for (const menu of [
      { location: "HEADER" as const, title: "منوی اصلی" },
      { location: "FOOTER_COMPANY" as const, title: "فوتر — شرکت" },
      { location: "FOOTER_CONTENT" as const, title: "فوتر — محتوا" },
      { location: "FOOTER_CONNECT" as const, title: "فوتر — ارتباط" },
    ]) {
      await tx.websiteMenu.upsert({
        where: { location: menu.location },
        create: menu,
        update: { title: menu.title },
      });
    }

    for (const setting of DEFAULT_SETTINGS) {
      await tx.websiteSetting.upsert({
        where: { key: setting.key },
        create: setting,
        update: {},
      });
    }

    await tx.websiteForm.upsert({
      where: { slug: "contact" },
      create: {
        kind: "CONTACT",
        slug: "contact",
        title: "فرم تماس",
        description: "پیام عمومی بازدیدکنندگان — ایجاد تیکت پشتیبانی",
        fields: [
          { name: "name", label: "نام", type: "text", required: true },
          { name: "phone", label: "تلفن", type: "tel", required: true },
          { name: "email", label: "ایمیل", type: "email", required: false },
          { name: "department", label: "واحد", type: "select", required: true },
          { name: "message", label: "پیام", type: "textarea", required: true },
        ],
        isActive: true,
      },
      update: {
        title: "فرم تماس",
        description: "پیام عمومی بازدیدکنندگان — ایجاد تیکت پشتیبانی",
        isActive: true,
      },
    });

    await tx.websiteForm.upsert({
      where: { slug: "consultation" },
      create: {
        kind: "INQUIRY",
        slug: "consultation",
        title: "مشاوره مهندسی",
        description: "درخواست مشاوره — ایجاد تیکت پشتیبانی",
        fields: [
          { name: "name", label: "نام", type: "text", required: true },
          { name: "phone", label: "تلفن", type: "tel", required: true },
          { name: "service", label: "خدمت", type: "select", required: true },
          { name: "projectType", label: "نوع پروژه", type: "text", required: true },
          { name: "budgetRange", label: "بودجه", type: "select", required: true },
          {
            name: "preferredCallback",
            label: "زمان تماس",
            type: "select",
            required: true,
          },
        ],
        isActive: true,
      },
      update: {
        title: "مشاوره مهندسی",
        isActive: true,
      },
    });

    await tx.websiteForm.upsert({
      where: { slug: "newsletter" },
      create: {
        kind: "NEWSLETTER",
        slug: "newsletter",
        title: "خبرنامه",
        description: "عضویت خبرنامه — بدون تیکت ERP",
        fields: [
          { name: "email", label: "ایمیل", type: "email", required: true },
          { name: "name", label: "نام", type: "text", required: false },
        ],
        isActive: true,
      },
      update: { isActive: true },
    });

    let seededSections = 0;
    for (const [slug, seeds] of Object.entries(PAGE_SECTION_SEEDS)) {
      const page = await tx.websitePage.findUnique({ where: { slug } });
      if (!page) continue;
      for (const seed of seeds) {
        const existing = await tx.websiteSection.findUnique({
          where: { pageId_key: { pageId: page.id, key: seed.key } },
        });
        if (existing) continue;
        await tx.websiteSection.create({
          data: {
            pageId: page.id,
            key: seed.key,
            title: seed.title ?? null,
            sortOrder: seed.sortOrder,
            isVisible: true,
            data: seed.data,
          },
        });
        seededSections += 1;
      }
    }

    let seededMenuItems = 0;
    for (const seed of MENU_ITEM_SEEDS) {
      const menu = await tx.websiteMenu.findUnique({
        where: { location: seed.location },
      });
      if (!menu) continue;
      const existingCount = await tx.websiteMenuItem.count({
        where: { menuId: menu.id, deletedAt: null },
      });
      if (existingCount > 0) continue;
      for (const item of seed.items) {
        await tx.websiteMenuItem.create({
          data: {
            menuId: menu.id,
            label: item.label,
            href: item.href,
            sortOrder: item.sortOrder,
            isVisible: true,
            isExternal: false,
          },
        });
        seededMenuItems += 1;
      }
    }

    let importedPosts = 0;
    for (const article of websiteBlogArticles) {
      const existing = await tx.websitePost.findUnique({
        where: { kind_slug: { kind: "BLOG", slug: article.slug } },
      });
      if (existing) continue;
      await tx.websitePost.create({
        data: {
          kind: "BLOG",
          slug: article.slug,
          title: article.title,
          summary: article.summary,
          body: article.body,
          status: "PUBLISHED",
          publishedAt: new Date(article.publishDateIso),
          coverLabel: article.coverLabel,
          featured: false,
        },
      });
      importedPosts += 1;
    }

    for (const article of websiteNewsArticles) {
      const existing = await tx.websitePost.findUnique({
        where: { kind_slug: { kind: "NEWS", slug: article.slug } },
      });
      if (existing) continue;
      await tx.websitePost.create({
        data: {
          kind: "NEWS",
          slug: article.slug,
          title: article.title,
          summary: article.summary,
          body: article.body,
          status: "PUBLISHED",
          publishedAt: new Date(article.publishDateIso),
          coverLabel: article.coverLabel,
          featured: false,
        },
      });
      importedPosts += 1;
    }

    await appendGapAuditEvent(tx, {
      module: "WEBSITE",
      eventType: "BOOTSTRAPPED",
      entityType: "WebsiteSetting",
      entityId: "bootstrap",
      actorId: actor.id,
      metadata: {
        importedPosts,
        pages: SYSTEM_PAGES.length,
        seededSections,
        seededMenuItems,
      },
    });

    return {
      pages: SYSTEM_PAGES.length,
      importedPosts,
      seededSections,
      seededMenuItems,
    };
  });
}

export async function getWebsiteCmsDashboard(actor: Actor) {
  await assertWebsiteCmsAccess(actor);

  const [
    pages,
    pagesPublished,
    pagesDraft,
    blogDrafts,
    blogPublished,
    newsDrafts,
    newsPublished,
    media,
    menus,
    redirects,
    forms,
    settings,
    submissions,
    recentActivity,
  ] = await Promise.all([
    prisma.websitePage.count({ where: { deletedAt: null } }),
    prisma.websitePage.count({
      where: { deletedAt: null, status: "PUBLISHED" },
    }),
    prisma.websitePage.count({
      where: { deletedAt: null, status: "DRAFT" },
    }),
    prisma.websitePost.count({
      where: { kind: "BLOG", status: "DRAFT", deletedAt: null },
    }),
    prisma.websitePost.count({
      where: { kind: "BLOG", status: "PUBLISHED", deletedAt: null },
    }),
    prisma.websitePost.count({
      where: { kind: "NEWS", status: "DRAFT", deletedAt: null },
    }),
    prisma.websitePost.count({
      where: { kind: "NEWS", status: "PUBLISHED", deletedAt: null },
    }),
    prisma.websiteMedia.count({ where: { deletedAt: null } }),
    prisma.websiteMenu.count(),
    prisma.websiteRedirect.count({ where: { deletedAt: null } }),
    prisma.websiteForm.count({ where: { deletedAt: null } }),
    prisma.websiteSetting.count(),
    prisma.websiteFormSubmission.count({ where: { deletedAt: null } }),
    prisma.auditEvent.findMany({
      where: { module: "WEBSITE" },
      orderBy: { occurredAt: "desc" },
      take: 12,
      select: {
        id: true,
        eventType: true,
        entityType: true,
        entityId: true,
        summary: true,
        occurredAt: true,
        actorName: true,
      },
    }),
  ]);

  return {
    pages,
    pagesPublished,
    pagesDraft,
    blog: { drafts: blogDrafts, published: blogPublished },
    news: { drafts: newsDrafts, published: newsPublished },
    media,
    menus,
    redirects,
    forms,
    settings,
    submissions,
    recentActivity,
  };
}
