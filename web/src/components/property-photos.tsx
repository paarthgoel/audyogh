import Image from "next/image";
import type { AssetType } from "@/lib/types";
import { AssetVisual } from "./asset-visual";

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
  if (!src) return <AssetVisual type={type} className={className} label={`Placeholder for ${title}`} />;
  return (
    <div className={`relative overflow-hidden bg-ink/5 ${className}`}>
      <Image src={src} alt={`Photo of ${title}`} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}

export function PhotoGallery({ photos, type, title }: { photos?: string[]; type: AssetType; title: string }) {
  if (!photos?.length) {
    return (
      <div>
        <AssetVisual type={type} className="aspect-[16/7] rounded-[var(--radius-card)]" label={`Placeholder for ${title}`} />
        <p className="mt-2 text-xs text-muted">Photos are added after Audyogh&apos;s site visit. Request a site visit to see it in person.</p>
      </div>
    );
  }
  const [cover, ...rest] = photos;
  return (
    <div className="grid gap-2 sm:grid-cols-4 sm:grid-rows-2">
      <a href={cover} target="_blank" rel="noopener" className={`relative block overflow-hidden rounded-[var(--radius-card)] bg-ink/5 ${rest.length ? "aspect-[16/10] sm:col-span-3 sm:row-span-2 sm:aspect-auto sm:min-h-80" : "aspect-[16/7] sm:col-span-4 sm:row-span-2"}`}>
        <Image src={cover} alt={`Photo of ${title}`} fill priority sizes="(min-width: 1024px) 700px, 100vw" className="object-cover" />
      </a>
      {rest.slice(0, 2).map((src, i) => (
        <a key={src} href={src} target="_blank" rel="noopener" className="relative hidden aspect-[4/3] overflow-hidden rounded-xl bg-ink/5 sm:block">
          <Image src={src} alt={`Photo ${i + 2} of ${title}`} fill sizes="240px" className="object-cover" />
          {i === 1 && rest.length > 2 && (
            <span className="absolute inset-0 grid place-items-center bg-ink/55 text-sm font-semibold text-white">+{rest.length - 2} more</span>
          )}
        </a>
      ))}
    </div>
  );
}
