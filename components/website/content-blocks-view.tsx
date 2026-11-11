import { WebsiteContainer } from "@/components/website/website-container";
import { WebsiteImage } from "@/components/website/website-image";
import { WebsiteSection } from "@/components/website/website-section";
import type { ResolvedContentBlock } from "@/lib/services/website/content-blocks";

type Props = {
  blocks: ResolvedContentBlock[];
  emptyMessage?: string;
};

/**
 * Public render for CMS content blocks (heading + paragraphs + optional image).
 */
export function ContentBlocksView({
  blocks,
  emptyMessage = "هنوز محتوایی برای این صفحه ثبت نشده است.",
}: Props) {
  if (blocks.length === 0) {
    return (
      <WebsiteSection tone="paper" title="محتوا">
        <WebsiteContainer>
          <p className="text-sm text-ink-soft">{emptyMessage}</p>
        </WebsiteContainer>
      </WebsiteSection>
    );
  }

  return (
    <>
      {blocks.map((block, index) => (
        <WebsiteSection
          key={block.key}
          eyebrow={`// ${String(index + 1).padStart(2, "0")}`}
          title={block.heading ?? undefined}
          tone={index % 2 === 0 ? "paper" : "paper-dim"}
        >
          <WebsiteContainer>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
              <div className="flex flex-col gap-4">
                {block.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)} className="text-ink-soft leading-8">
                    {paragraph}
                  </p>
                ))}
              </div>
              {block.image ? (
                <figure className="overflow-hidden border border-ink/15 bg-paper-dim">
                  <div className="relative aspect-[4/3] w-full">
                    <WebsiteImage
                      src={block.image.url}
                      alt={block.image.alt || block.heading || ""}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 40vw"
                    />
                  </div>
                  {block.image.caption ? (
                    <figcaption className="website-caption border-t border-ink/10 px-3 py-2 text-ink-soft">
                      {block.image.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ) : null}
            </div>
          </WebsiteContainer>
        </WebsiteSection>
      ))}
    </>
  );
}
