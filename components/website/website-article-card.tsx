import Link from "next/link";
import type { ReactNode } from "react";

import { WebsiteCoverPlaceholder } from "@/components/website/website-cover-placeholder";
import { WebsiteCard } from "@/components/website/website-card";
import { WebsiteImage } from "@/components/website/website-image";
import { cn } from "@/lib/utils/cn";

export type WebsiteArticleCardModel = {
  href: string;
  title: string;
  summary: string;
  dateLabel: string;
  coverLabel: string;
  /** CMS or public cover URL */
  coverImageUrl?: string | null;
  meta?: string;
  tags?: string[];
  code?: string;
};

const FIGURE_RE = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/;
const INLINE_LINK_RE = /\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g;

function renderInlineMarkdown(text: string): ReactNode[] | string {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const re = new RegExp(INLINE_LINK_RE.source, "g");
  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const [, label, href] = match;
    const external = href.startsWith("http");
    nodes.push(
      <Link
        key={`${href}-${match.index}`}
        href={href}
        className="text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
        {...(external
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
      >
        {label}
      </Link>,
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes.length > 0 ? nodes : text;
}

type WebsiteArticleCardProps = {
  article: WebsiteArticleCardModel;
  className?: string;
};

/**
 * Blog / News index card — interaction container with cover placeholder.
 */
export function WebsiteArticleCard({ article, className }: WebsiteArticleCardProps) {
  return (
    <WebsiteCard
      href={article.href}
      variant="interactive"
      className={cn("flex h-full flex-col !p-0 overflow-hidden", className)}
    >
      <WebsiteCoverPlaceholder
        label={article.coverLabel}
        code={article.code}
        imageUrl={article.coverImageUrl}
        className="rounded-none border-0 border-b border-dashed border-ink/15"
      />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <p className="website-caption" data-latin-nums="true">
            {article.dateLabel}
          </p>
          {article.meta ? (
            <>
              <span className="text-ink/30" aria-hidden>
                ·
              </span>
              <p className="website-caption text-line">{article.meta}</p>
            </>
          ) : null}
        </div>
        <h3 className="website-h3 mt-2 text-ink">{article.title}</h3>
        <p className="website-small mt-2 flex-1 text-ink-soft">{article.summary}</p>
        {article.tags && article.tags.length > 0 ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <li
                key={tag}
                className="border border-ink/15 px-2 py-0.5 website-caption text-ink-soft"
              >
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </WebsiteCard>
  );
}

type WebsiteArticleBodyProps = {
  paragraphs: string[];
  className?: string;
};

/**
 * Renders article body blocks:
 * - `##` / `###` → headings
 * - `![alt](url)` or `![alt](url "caption")` → figure
 * - `- item` → list item
 * - otherwise → paragraph (supports `[label](url)` inline links)
 */
export function WebsiteArticleBody({ paragraphs, className }: WebsiteArticleBodyProps) {
  return (
    <div className={cn("space-y-5", className)}>
      {paragraphs.map((paragraph, index) => {
        const trimmed = paragraph.trim();
        const figure = FIGURE_RE.exec(trimmed);
        if (figure) {
          const [, alt, src, caption] = figure;
          return (
            <figure key={index} className="overflow-hidden border border-ink/15">
              <div className="relative aspect-[16/9] w-full">
                <WebsiteImage
                  src={src}
                  alt={alt || caption || "تصویر مطلب"}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 960px"
                />
              </div>
              {caption || alt ? (
                <figcaption className="border-t border-ink/10 bg-paper-dim px-3 py-2 website-caption text-ink-soft">
                  {caption || alt}
                </figcaption>
              ) : null}
            </figure>
          );
        }
        if (trimmed.startsWith("### ")) {
          return (
            <h3 key={index} className="website-h3 pt-2 text-ink">
              {trimmed.slice(4)}
            </h3>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h2 key={index} className="website-h2 pt-4 text-ink">
              {trimmed.slice(3)}
            </h2>
          );
        }
        if (trimmed.startsWith("- ")) {
          return (
            <p
              key={index}
              className="website-body ps-4 text-ink-soft leading-relaxed"
              data-latin-nums="true"
            >
              <span className="me-2 text-ink" aria-hidden>
                •
              </span>
              {renderInlineMarkdown(trimmed.slice(2))}
            </p>
          );
        }
        return (
          <p
            key={index}
            className="website-body text-ink-soft leading-relaxed"
            data-latin-nums="true"
          >
            {renderInlineMarkdown(paragraph)}
          </p>
        );
      })}
    </div>
  );
}

type WebsiteRelatedArticlesProps = {
  title?: string;
  items: WebsiteArticleCardModel[];
  className?: string;
};

export function WebsiteRelatedArticles({
  title = "مطالب مرتبط",
  items,
  className,
}: WebsiteRelatedArticlesProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className={className}>
      {title ? <h2 className="website-h2 text-ink">{title}</h2> : null}
      <ul className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", title && "mt-6")}>
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="block border border-ink/15 bg-paper p-5 transition-colors duration-[var(--motion-fast)] hover:border-ink/35 hover:bg-paper-dim"
            >
              <p className="website-caption" data-latin-nums="true">
                {item.dateLabel}
              </p>
              <h3 className="website-h3 mt-2 text-ink">{item.title}</h3>
              <p className="website-small mt-2 text-ink-soft">{item.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
