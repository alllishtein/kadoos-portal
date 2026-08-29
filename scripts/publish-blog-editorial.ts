/**
 * Publish editorial blog Markdown from content/blog/*.md into Website CMS.
 * Live site source of truth = published WebsitePost rows (not blog-content.ts).
 *
 * On create: applies frontmatter status (DRAFT / SCHEDULED / PUBLISHED).
 * On update: preserves existing CMS status / publishedAt / scheduledAt so
 * redeploy does not demote posts that editors published in /admin/website/blog.
 * Pass --force-status to apply frontmatter status even on update.
 *
 * Usage:
 *   npx tsx scripts/publish-blog-editorial.ts
 *   npx tsx scripts/publish-blog-editorial.ts content/blog/my-slug.md
 *   npx tsx scripts/publish-blog-editorial.ts --force-status content/blog/my-slug.md
 *   npm run blog:publish
 */

import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { PrismaClient } from "@prisma/client";

import {
  parseBlogMarkdown,
  type BlogMarkdownDocument,
} from "../lib/website/blog-markdown";
import { getStorageProvider } from "../lib/providers/storage";

const CONTENT_DIR = path.join(process.cwd(), "content", "blog");
const prisma = new PrismaClient();

function slugifyTag(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\u0600-\u06FF-]/g, "")
    .slice(0, 80);
}

function wantsForceStatus(argv: string[]): boolean {
  return (
    argv.includes("--force-status") ||
    process.env.BLOG_FORCE_STATUS === "1" ||
    process.env.BLOG_FORCE_STATUS === "true"
  );
}

async function ensureAuthor(name: string): Promise<string> {
  const existing = await prisma.websiteAuthor.findFirst({
    where: { name, deletedAt: null },
    select: { id: true },
  });
  if (existing) return existing.id;
  const created = await prisma.websiteAuthor.create({
    data: { name, isActive: true },
    select: { id: true },
  });
  return created.id;
}

async function ensureTags(titles: string[]): Promise<string[]> {
  const ids: string[] = [];
  for (const title of titles) {
    const slug = slugifyTag(title) || `tag-${Date.now()}`;
    const tag = await prisma.websiteTag.upsert({
      where: { slug },
      create: { slug, title },
      update: { title, deletedAt: null },
      select: { id: true },
    });
    ids.push(tag.id);
  }
  return ids;
}

async function ensureCoverMedia(
  publicPath: string | null | undefined,
  alt: string,
): Promise<string | null> {
  if (!publicPath || !publicPath.startsWith("/")) return null;
  const absolute = path.join(
    process.cwd(),
    "public",
    publicPath.replace(/^\//, ""),
  );
  if (!existsSync(absolute)) {
    console.warn(`Cover file missing: ${absolute}`);
    return null;
  }

  const filename = path.basename(absolute);
  const existing = await prisma.websiteMedia.findFirst({
    where: {
      deletedAt: null,
      folder: "/blog",
      filename,
      altText: alt,
    },
    select: { id: true },
  });
  if (existing) return existing.id;

  const bytes = await readFile(absolute);
  const id = `m${Date.now().toString(36)}`;
  const relativePath = `website/blog/${id}-${filename}`;
  const storage = getStorageProvider();
  const stored = await storage.save(relativePath, bytes);
  const media = await prisma.websiteMedia.create({
    data: {
      kind: "IMAGE",
      filename,
      storagePath: stored.relativePath,
      mimeType: filename.endsWith(".png") ? "image/png" : "image/jpeg",
      sizeBytes: stored.sizeBytes,
      folder: "/blog",
      altText: alt,
      caption: alt,
    },
    select: { id: true },
  });
  return media.id;
}

async function syncRelations(fromPostId: string, relatedSlugs: string[]) {
  await prisma.websitePostRelation.deleteMany({ where: { fromPostId } });
  if (relatedSlugs.length === 0) return;
  const related = await prisma.websitePost.findMany({
    where: {
      kind: "BLOG",
      slug: { in: relatedSlugs },
      deletedAt: null,
    },
    select: { id: true },
  });
  if (related.length === 0) return;
  await prisma.websitePostRelation.createMany({
    data: related.map((item) => ({
      fromPostId,
      toPostId: item.id,
    })),
    skipDuplicates: true,
  });
}

async function upsertSeo(postId: string, doc: BlogMarkdownDocument) {
  const metaTitle =
    doc.metaTitle?.trim() || `${doc.title} | گروه مهندسین کادوس`;
  const metaDescription = doc.metaDescription?.trim() || doc.summary;
  const canonicalPath = `/blog/${doc.slug}`;
  const existing = await prisma.websiteSeo.findUnique({ where: { postId } });
  const payload = {
    locale: "fa",
    metaTitle,
    metaDescription,
    ogTitle: metaTitle,
    ogDescription: metaDescription,
    twitterTitle: metaTitle,
    twitterDescription: metaDescription,
    canonicalPath,
    robotsIndex: true,
    robotsFollow: true,
    sitemapInclude: true,
  };
  if (existing) {
    await prisma.websiteSeo.update({
      where: { id: existing.id },
      data: payload,
    });
  } else {
    await prisma.websiteSeo.create({
      data: { ...payload, postId },
    });
  }
}

async function publishDocument(
  doc: BlogMarkdownDocument,
  options: { forceStatus: boolean },
) {
  if (doc.body.length === 0) {
    throw new Error(`Empty body: ${doc.sourcePath}`);
  }

  const authorId = await ensureAuthor(doc.author);
  const tagIds = await ensureTags(doc.tags);
  const coverMediaId = await ensureCoverMedia(
    doc.coverImageUrl,
    doc.coverLabel,
  );

  const existing = await prisma.websitePost.findUnique({
    where: { kind_slug: { kind: "BLOG", slug: doc.slug } },
    select: {
      id: true,
      status: true,
      publishedAt: true,
      scheduledAt: true,
    },
  });

  const status = doc.status ?? "PUBLISHED";
  const scheduledAt =
    status === "SCHEDULED"
      ? new Date(doc.scheduledAt ?? doc.publishDateIso)
      : null;
  if (status === "SCHEDULED" && Number.isNaN(scheduledAt?.getTime())) {
    throw new Error(`Invalid scheduledAt/publishDateIso for ${doc.slug}`);
  }

  const contentFields = {
    title: doc.title,
    summary: doc.summary,
    body: doc.body,
    coverLabel: doc.coverLabel,
    coverMediaId,
    authorId,
    featured: Boolean(doc.featured),
    locale: "fa" as const,
  };

  const statusFields = {
    status,
    publishedAt:
      status === "PUBLISHED" ? new Date(doc.publishDateIso) : null,
    scheduledAt,
  };

  // Existing row: keep CMS publish state unless --force-status (redeploy-safe).
  const applyStatusFromMarkdown = !existing || options.forceStatus;

  const post = existing
    ? await prisma.websitePost.update({
        where: { id: existing.id },
        data: {
          ...contentFields,
          ...(applyStatusFromMarkdown ? statusFields : {}),
          tags: {
            deleteMany: {},
            create: tagIds.map((tagId) => ({ tagId })),
          },
        },
        select: { id: true, slug: true, status: true },
      })
    : await prisma.websitePost.create({
        data: {
          kind: "BLOG",
          slug: doc.slug,
          ...contentFields,
          ...statusFields,
          tags: {
            create: tagIds.map((tagId) => ({ tagId })),
          },
        },
        select: { id: true, slug: true, status: true },
      });

  await upsertSeo(post.id, doc);
  await syncRelations(post.id, doc.relatedSlugs);
  const statusNote =
    existing && !options.forceStatus
      ? ` (kept CMS status=${post.status})`
      : ` (status=${post.status})`;
  console.log(`Published: /blog/${post.slug} ← ${doc.sourcePath}${statusNote}`);
}

async function resolveInputFiles(argv: string[]): Promise<string[]> {
  const args = argv.slice(2).filter((arg) => !arg.startsWith("-"));
  if (args.length > 0) {
    return args.map((arg) =>
      path.isAbsolute(arg) ? arg : path.join(process.cwd(), arg),
    );
  }
  if (!existsSync(CONTENT_DIR)) {
    throw new Error(
      `Missing ${CONTENT_DIR} — create Markdown posts under content/blog/`,
    );
  }
  const names = await readdir(CONTENT_DIR);
  return names
    .filter((name) => name.endsWith(".md") && !name.startsWith("_"))
    .map((name) => path.join(CONTENT_DIR, name))
    .sort();
}

async function main() {
  const forceStatus = wantsForceStatus(process.argv);
  const files = await resolveInputFiles(process.argv);
  if (files.length === 0) {
    throw new Error("No Markdown files to publish");
  }

  for (const file of files) {
    const raw = await readFile(file, "utf8");
    const doc = parseBlogMarkdown(raw, path.relative(process.cwd(), file));
    await publishDocument(doc, { forceStatus });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
