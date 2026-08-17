/**
 * Parse editorial Markdown posts under content/blog/*.md
 * Frontmatter is a simple YAML-ish block (no gray-matter dependency).
 */

export type BlogMarkdownFrontmatter = {
  slug: string;
  title: string;
  summary: string;
  author: string;
  publishDateIso: string;
  publishDateLabel: string;
  coverLabel: string;
  coverImageUrl?: string | null;
  tags: string[];
  relatedSlugs: string[];
  metaTitle?: string;
  metaDescription?: string;
  featured?: boolean;
  status?: "DRAFT" | "SCHEDULED" | "PUBLISHED";
  /** UTC instant for SCHEDULED posts; defaults to publishDateIso. */
  scheduledAt?: string;
};

export type BlogMarkdownDocument = BlogMarkdownFrontmatter & {
  /** Body blocks: paragraphs / headings / figures / bullets */
  body: string[];
  sourcePath: string;
};

function parseScalar(raw: string): string {
  const value = raw.trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

function parseList(raw: string): string[] {
  const value = parseScalar(raw);
  if (!value) return [];
  if (value.startsWith("[") && value.endsWith("]")) {
    try {
      const parsed = JSON.parse(value.replace(/'/g, '"')) as unknown;
      if (Array.isArray(parsed)) {
        return parsed.map(String).map((item) => item.trim()).filter(Boolean);
      }
    } catch {
      // fall through to comma split
    }
  }
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseFrontmatter(block: string): Record<string, string> {
  const result: Record<string, string> = {};
  let currentKey: string | null = null;
  let multiline: string[] = [];

  const flushMultiline = () => {
    if (!currentKey) return;
    result[currentKey] = multiline.join("\n").trim();
    currentKey = null;
    multiline = [];
  };

  for (const line of block.split(/\r?\n/)) {
    if (currentKey) {
      if (/^\S/.test(line) && line.includes(":")) {
        flushMultiline();
      } else {
        multiline.push(line.replace(/^\s{2}/, ""));
        continue;
      }
    }

    const match = /^([A-Za-z][A-Za-z0-9_]*)\s*:\s*(.*)$/.exec(line);
    if (!match) continue;
    const [, key, rest] = match;
    if (rest.trim() === "|" || rest.trim() === ">") {
      currentKey = key;
      multiline = [];
      continue;
    }
    result[key] = parseScalar(rest);
  }
  flushMultiline();
  return result;
}

/** Split Markdown body into CMS paragraph blocks (blank-line separated). */
export function markdownBodyToBlocks(markdown: string): string[] {
  return markdown
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function parseBlogMarkdown(
  source: string,
  sourcePath = "unknown.md",
): BlogMarkdownDocument {
  const normalized = source.replace(/^\uFEFF/, "").trim();
  if (!normalized.startsWith("---")) {
    throw new Error(`Missing frontmatter in ${sourcePath}`);
  }
  const end = normalized.indexOf("\n---", 3);
  if (end < 0) {
    throw new Error(`Unclosed frontmatter in ${sourcePath}`);
  }
  const fmBlock = normalized.slice(3, end).trim();
  const bodyMd = normalized.slice(end + 4).replace(/^\n+/, "");
  const fm = parseFrontmatter(fmBlock);

  const required = [
    "slug",
    "title",
    "summary",
    "author",
    "publishDateIso",
    "publishDateLabel",
    "coverLabel",
  ] as const;
  for (const key of required) {
    if (!fm[key]?.trim()) {
      throw new Error(`Missing frontmatter field "${key}" in ${sourcePath}`);
    }
  }

  const status =
    fm.status === "DRAFT" ||
    fm.status === "SCHEDULED" ||
    fm.status === "PUBLISHED"
      ? fm.status
      : "PUBLISHED";
  const scheduledAt =
    status === "SCHEDULED"
      ? (fm.scheduledAt?.trim() || fm.publishDateIso)
      : undefined;

  return {
    slug: fm.slug,
    title: fm.title,
    summary: fm.summary,
    author: fm.author,
    publishDateIso: fm.publishDateIso,
    publishDateLabel: fm.publishDateLabel,
    coverLabel: fm.coverLabel,
    coverImageUrl: fm.coverImageUrl?.trim() || null,
    tags: parseList(fm.tags ?? ""),
    relatedSlugs: parseList(fm.relatedSlugs ?? ""),
    metaTitle: fm.metaTitle?.trim() || undefined,
    metaDescription: fm.metaDescription?.trim() || undefined,
    featured: fm.featured === "true" || fm.featured === "1",
    status,
    scheduledAt,
    body: markdownBodyToBlocks(bodyMd),
    sourcePath,
  };
}
