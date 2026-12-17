import { formatArea, hasArea, priceLabel } from "./format";
import type { Listing, Park } from "./types";
import { isBundledPhoto, photoUrl } from "./photos";

/** Small, optimised thumbnail for map popups (served by Next's image optimiser from our Blob store). */
export const thumb = (src?: string, w = 384) => {
  if (!src) return undefined;
  const url = photoUrl(src);
  return isBundledPhoto(url) ? url : `/_next/image?url=${encodeURIComponent(url)}&w=${w}&q=70`;
};

/** Price pill label: price when there is one, otherwise the size, so pins stay informative. */
export function pinLabel(l: Listing) {
  if (l.price.amount > 0) return priceLabel(l);
  return hasArea(l) ? formatArea(l.area.value, l.area.unit) : "On request";
}

export function listingPin(l: Listing) {
  return {
    id: l.id,
    slug: l.slug,
    title: l.title,
    price: pinLabel(l),
    lat: l.lat,
    lng: l.lng,
    photo: thumb(l.photos?.[0]),
    subtitle: [priceLabel(l), l.district || l.city, l.state].filter(Boolean).join(" · "),
  };
}

export function parkPin(p: Park) {
  return { id: p.id, slug: "", title: p.name, price: p.name, lat: p.lat, lng: p.lng, photo: thumb(p.photos?.[0]), subtitle: [p.city, p.state].filter(Boolean).join(", ") };
}
