import { WebsiteImage } from "@/components/website/website-image";
import { HOME_HERO_IMAGE } from "@/lib/website/home-images";

import { HomeHeroBlueprintArt } from "./home-hero-blueprint-art";

/** Hero atmosphere: photo + blueprint overlay. */
export function HomeHeroMedia() {
  return (
    <div className="relative h-full w-full">
      <WebsiteImage
        src={HOME_HERO_IMAGE.src}
        alt={HOME_HERO_IMAGE.alt}
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div
        className="absolute inset-0 bg-[#0f2744]/75"
        aria-hidden
      />
      <div className="absolute inset-0 opacity-60 mix-blend-screen" aria-hidden>
        <HomeHeroBlueprintArt />
      </div>
    </div>
  );
}
