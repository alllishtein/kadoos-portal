import { WebsiteImage } from "@/components/website/website-image";
import { HOME_HERO_IMAGE } from "@/lib/website/home-images";

import { HomeHeroAtmosphereOverlay } from "./home-hero-atmosphere-overlay";

/** Hero atmosphere: photo + blueprint overlay (SVG fallback / lazy WebGL building). */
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
      <HomeHeroAtmosphereOverlay />
    </div>
  );
}
