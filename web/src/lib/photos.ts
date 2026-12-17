/**
 * Where property photos are served from.
 *
 * Migrated photos ship with the site itself under public/photos/<projectId>/<n>.webp
 * (compressed copies of the originals). Their records still hold the old Blob address,
 * so every render maps it here. Photos uploaded by listers keep their Blob address.
 */
const LEGACY_BLOB = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/properties\/(\d+)\/(\d+)\.webp$/;

export function photoUrl(src: string): string {
  const m = src.match(LEGACY_BLOB);
  return m ? `/photos/${m[1]}/${m[2]}.webp` : src;
}

/** Bundled photos are already sized and compressed, so they skip the image optimiser. */
export const isBundledPhoto = (src: string) => src.startsWith("/photos/");
