import { WebsiteImage } from "@/components/website/website-image";
import { HOME_INTRO_IMAGES } from "@/lib/website/home-images";

export function HomeIntroVisual() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {HOME_INTRO_IMAGES.map((image, index) => (
        <figure
          key={image.src}
          className={
            index === 0
              ? "relative aspect-[4/3] overflow-hidden border border-ink/15 sm:row-span-2 sm:aspect-auto sm:min-h-[420px]"
              : "relative aspect-[16/10] overflow-hidden border border-ink/15"
          }
        >
          <WebsiteImage
            src={image.src}
            alt={image.alt}
            fill
            sizes="(max-width: 768px) 100vw, 40vw"
            className="object-cover"
          />
          <figcaption className="sr-only">{image.alt}</figcaption>
        </figure>
      ))}
    </div>
  );
}
