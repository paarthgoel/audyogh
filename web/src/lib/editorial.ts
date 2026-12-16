/**
 * Hand-picked imagery and highlights for the home page. All photos are the projects' own,
 * migrated from Indlay into our Blob store (never stock photography).
 */
const BLOB = "https://smd9h5nyymrcjfp8.public.blob.vercel-storage.com/indlay";

export const HERO_PHOTO = { src: `${BLOB}/377/0.webp`, caption: "Lepakshi Knowledge Park, Andhra Pradesh", href: "/parks/lepakshi-knowledge-park" };

/** Parks with real aerial photography (not master plans), shown in "Featured industrial parks". */
export const FEATURED_PARK_SLUGS = [
  "lepakshi-knowledge-park",
  "miles-city-maha-integrated-life-sciences-city-raigad-maharashtra",
  "gmr-krishnagiri-special-investment-region-gksir",
  "reliance-met-city",
  "satyavedu-reserve-infracity-pvt-ltd",
  "integrated-industrial-estate-haridwar-iie-haridwar",
  "mundra-special-economic-zone-mundra-sez-mundra-gujarat",
  "jawaharlal-nehru-pharma-city-jnpc-visakhapatnam-andhra-pradesh",
];
