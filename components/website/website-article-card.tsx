import Link from "next/link";

import { WebsiteCoverPlaceholder } from "@/components/website/website-cover-placeholder";
import { WebsiteCard } from "@/components/website/website-card";
import { cn } from "@/lib/utils/cn";

export type WebsiteArticleCardModel = {
  href: string;
  title: string;
  summary: string;
  dateLabel: string;
  coverLabel: string;
  meta?: string;
  tags?: string[];
  code?: string;
};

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

export function WebsiteArticleBody({ paragraphs, className }: WebsiteArticleBodyProps) {
  return (
    <div className={cn("space-y-5", className)}>
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="website-body text-ink-soft leading-relaxed">
          {paragraph}
        </p>
      ))}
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
