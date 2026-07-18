/**
 * Public website content search — Sprint 5 / 9.
 * Indexes marketing content only. NEVER uses ERP `/api/search`.
 * CMS-first via public loaders; falls back to static modules.
 */

import {
  listPublicBlogArticles,
  listPublicNewsArticles,
} from "@/lib/services/website/public/content";
import { getFaqContent } from "@/lib/services/website/faq-loader";
import { getProjectsContent } from "@/lib/services/website/projects-loader";
import { getServicesContent } from "@/lib/services/website/services-loader";

export type WebsiteSearchType =
  | "blog"
  | "news"
  | "service"
  | "project"
  | "faq";

export type WebsiteSearchDocument = {
  id: string;
  type: WebsiteSearchType;
  title: string;
  summary: string;
  href: string;
  /** Lowercased haystack for matching */
  keywords: string;
  typeLabel: string;
};

export type WebsiteSearchResult = {
  query: string;
  total: number;
  items: WebsiteSearchDocument[];
};

const TYPE_LABELS: Record<WebsiteSearchType, string> = {
  blog: "وبلاگ",
  news: "اخبار",
  service: "خدمات",
  project: "پروژه‌ها",
  faq: "پرسش‌ها",
};

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/\u200c/g, "")
    .trim();
}

/**
 * Build the public content index from CMS loaders (static fallback inside loaders).
 */
export async function buildWebsiteSearchIndex(): Promise<WebsiteSearchDocument[]> {
  const docs: WebsiteSearchDocument[] = [];

  const [blog, news, servicesContent, projectsContent, faqContent] =
    await Promise.all([
      listPublicBlogArticles(1, 200),
      listPublicNewsArticles(1, 200),
      getServicesContent(),
      getProjectsContent(),
      getFaqContent(),
    ]);

  for (const article of blog.items) {
    docs.push({
      id: `blog:${article.slug}`,
      type: "blog",
      title: article.title,
      summary: article.summary,
      href: `/blog/${article.slug}`,
      typeLabel: TYPE_LABELS.blog,
      keywords: normalize(
        [article.title, article.summary, article.author, ...article.tags, ...article.body].join(
          " ",
        ),
      ),
    });
  }

  for (const article of news.items) {
    docs.push({
      id: `news:${article.slug}`,
      type: "news",
      title: article.title,
      summary: article.summary,
      href: `/news/${article.slug}`,
      typeLabel: TYPE_LABELS.news,
      keywords: normalize(
        [
          article.title,
          article.summary,
          article.author,
          ...article.tags,
          ...article.body,
        ].join(" "),
      ),
    });
  }

  for (const service of servicesContent.services) {
    docs.push({
      id: `service:${service.slug}`,
      type: "service",
      title: service.title,
      summary: service.summary,
      href: `/services#${service.slug}`,
      typeLabel: TYPE_LABELS.service,
      keywords: normalize(
        [service.title, service.summary, service.code, service.slug].join(" "),
      ),
    });
  }

  for (const project of projectsContent.projects) {
    docs.push({
      id: `project:${project.slug}`,
      type: "project",
      title: project.title,
      summary: project.summary,
      href: `/projects`,
      typeLabel: TYPE_LABELS.project,
      keywords: normalize(
        [
          project.title,
          project.summary,
          project.location,
          project.discipline,
          project.code,
        ].join(" "),
      ),
    });
  }

  for (const category of faqContent.categories) {
    for (const item of category.items) {
      docs.push({
        id: `faq:${item.id}`,
        type: "faq",
        title: item.question,
        summary: item.answer,
        href: `/faq#${category.id}-${item.id}`,
        typeLabel: TYPE_LABELS.faq,
        keywords: normalize([item.question, item.answer, category.title].join(" ")),
      });
    }
  }

  return docs;
}

let cachedIndex: WebsiteSearchDocument[] | null = null;
let cachePromise: Promise<WebsiteSearchDocument[]> | null = null;

export async function getWebsiteSearchIndex(): Promise<WebsiteSearchDocument[]> {
  if (cachedIndex) return cachedIndex;
  if (!cachePromise) {
    cachePromise = buildWebsiteSearchIndex().then((docs) => {
      cachedIndex = docs;
      return docs;
    });
  }
  return cachePromise;
}

export async function searchWebsiteContent(
  rawQuery: string,
  limit = 40,
): Promise<WebsiteSearchResult> {
  const query = rawQuery.trim();
  if (!query) {
    return { query: "", total: 0, items: [] };
  }

  const tokens = normalize(query)
    .split(/\s+/)
    .filter(Boolean);

  const index = await getWebsiteSearchIndex();
  const items = index
    .map((doc) => {
      const haystack = `${normalize(doc.title)} ${doc.keywords}`;
      let score = 0;
      for (const token of tokens) {
        if (normalize(doc.title).includes(token)) {
          score += 3;
        }
        if (haystack.includes(token)) {
          score += 1;
        }
      }
      return { doc, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.doc);

  return { query, total: items.length, items };
}
