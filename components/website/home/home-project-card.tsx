import type { HomeProjectItem } from "@/lib/website/home-content";
import { HOME_PROJECT_IMAGES } from "@/lib/website/home-images";

import { WebsiteCard } from "@/components/website/website-card";
import { WebsiteImage } from "@/components/website/website-image";

type HomeProjectCardProps = {
  project: HomeProjectItem;
};

export function HomeProjectCard({ project }: HomeProjectCardProps) {
  const image = HOME_PROJECT_IMAGES[project.slug];

  return (
    <WebsiteCard href="/projects" variant="interactive" className="overflow-hidden p-0">
      {image ? (
        <div className="relative aspect-[16/10] border-b border-ink/10">
          <WebsiteImage
            src={image.src}
            alt={image.alt}
            fill
            sizes="(max-width: 640px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      ) : null}
      <div className="flex flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="website-eyebrow" data-latin-nums="true">
            {`// ${project.code}`}
          </p>
          <p className="website-caption" data-latin-nums="true">
            {project.location}
          </p>
        </div>
        <h3 className="website-h3 mt-3 text-ink">{project.title}</h3>
        <p className="website-caption mt-1 text-line">{project.discipline}</p>
        <p className="website-small mt-3 flex-1 text-ink-soft">{project.summary}</p>
      </div>
    </WebsiteCard>
  );
}
