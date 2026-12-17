import type { AssetType } from "@/lib/types";
import { AssetVisual } from "./asset-visual";
import { SafeImage } from "./safe-image";
import { photoUrl } from "@/lib/photos";

/**
 * Real photos when the property has them (stored in Vercel Blob), otherwise the typed placeholder.
 * Never stock imagery: a photo on Audyogh must be of the property itself.
 */
export function PropertyCover({
  photos,
  type,
  title,
  className = "",
  sizes = "(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw",
  priority = false,
}: {
  photos?: string[];
  type: AssetType;
  title: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const src = photos?.[0];
  if (!src)
    return (
      <AssetVisual
        type={type}
        className={className}
        label={`Placeholder for ${title}`}
      />
    );
  return (
    <div className={`relative overflow-hidden bg-ink/5 ${className}`}>
      <SafeImage
        src={src}
        alt={`Photo of ${title}`}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
        fallback={
          <AssetVisual
            type={type}
            className="size-full"
            label={`Placeholder for ${title}`}
          />
        }
      />
    </div>
  );
}

export function PhotoGallery({
  photos,
  type,
  title,
}: {
  photos?: string[];
  type: AssetType;
  title: string;
}) {
  if (!photos?.length) {
    return (
      <div>
        <AssetVisual
          type={type}
          className="aspect-[21/9] rounded-[var(--radius-card)]"
          label={`Placeholder for ${title}`}
        />
        <p className="mt-2 text-xs text-muted">
          Photos are added after Audyogh&apos;s site visit. Request a site visit
          to see it in person.
        </p>
      </div>
    );
  }
  const [cover, ...rest] = photos;
  const side = rest.slice(0, 4);
  // 1 photo: wide banner. 2–5: mosaic with the cover on the left (Crexi / Airbnb pattern).
  return (
    <div className="relative">
      <div
        className={`grid h-[300px] gap-2 overflow-hidden rounded-[var(--radius-card)] sm:h-[440px] ${side.length ? "sm:grid-cols-4 sm:grid-rows-2" : ""}`}
      >
        <Tile
          type={type}
          src={cover}
          alt={`Photo of ${title}`}
          priority
          className={side.length ? "sm:col-span-2 sm:row-span-2" : ""}
          sizes={side.length ? "(min-width: 640px) 50vw, 100vw" : "100vw"}
        />
        {side.map((src, i) => (
          <Tile
            key={src}
            type={type}
            src={src}
            alt={`Photo ${i + 2} of ${title}`}
            sizes="25vw"
            className={`hidden sm:block ${side.length === 1 ? "sm:col-span-2 sm:row-span-2" : side.length === 2 ? "sm:col-span-2" : side.length === 3 && i === 0 ? "sm:col-span-2" : ""}`}
          />
        ))}
      </div>
      {photos.length > 1 && (
        <details className="group">
          <summary className="btn-ghost absolute right-4 bottom-4 cursor-pointer bg-paper/95 shadow-md backdrop-blur group-open:hidden">
            Show all {photos.length} photos
          </summary>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {photos.map((src, i) => (
              <Tile
                key={src}
                type={type}
                src={src}
                alt={`Photo ${i + 1} of ${title}`}
                sizes="(min-width: 640px) 50vw, 100vw"
                className="aspect-[4/3] rounded-xl"
              />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

function Tile({
  type,
  src,
  alt,
  className = "",
  sizes,
  priority = false,
}: {
  type: AssetType;
  src: string;
  alt: string;
  className?: string;
  sizes: string;
  priority?: boolean;
}) {
  return (
    <a
      href={photoUrl(src)}
      target="_blank"
      rel="noopener"
      className={`group/tile relative block min-h-0 overflow-hidden bg-sand ${className}`}
    >
      <SafeImage
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover transition-transform duration-500 group-hover/tile:scale-[1.03]"
        fallback={
          <AssetVisual
            type={type}
            className="size-full"
            label={alt.replace("Photo", "Placeholder for photo")}
          />
        }
      />
    </a>
  );
}
