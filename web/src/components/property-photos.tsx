import type { AssetType } from "@/lib/types";
import { AssetVisual } from "./asset-visual";
import { SafeImage } from "./safe-image";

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

export { PhotoGallery } from "./photo-gallery";
