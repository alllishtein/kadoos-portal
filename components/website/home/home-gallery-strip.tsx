import { WebsiteImage } from "@/components/website/website-image";
import { HOME_GALLERY_IMAGES } from "@/lib/website/home-images";

export function HomeGalleryStrip() {
  return (
    <section
      aria-label="نمونه تصاویر پروژه‌ها"
      className="border-y border-ink/15 bg-paper-dim"
    >
      <div className="grid md:grid-cols-3">
        {HOME_GALLERY_IMAGES.map((image, index) => (
          <figure
            key={`${image.src}-${index}`}
            className="relative aspect-[16/10] overflow-hidden border-ink/10 md:border-s md:first:border-s-0"
          >
            <WebsiteImage
              src={image.src}
              alt={image.alt}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition-transform duration-500 hover:scale-[1.03]"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent"
              aria-hidden
            />
            <figcaption className="absolute inset-x-0 bottom-0 p-4 text-sm text-paper">
              {image.alt}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
