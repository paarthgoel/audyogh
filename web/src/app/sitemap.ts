import type { MetadataRoute } from "next";
import { CLUSTERS } from "@/lib/constants";
import { getBrokers, getParks, getPublishedListings } from "@/lib/store";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://audyogh.com";
  const [listings, parks, brokers] = await Promise.all([getPublishedListings(), getParks(), getBrokers()]);
  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/search`, changeFrequency: "daily" },
    { url: `${base}/parks` },
    { url: `${base}/brokers` },
    { url: `${base}/requirement` },
    { url: `${base}/verification` },
    ...CLUSTERS.map((c) => ({ url: `${base}/clusters/${c.slug}`, changeFrequency: "daily" as const, priority: 0.9 })),
    ...listings.map((l) => ({ url: `${base}/listings/${l.slug}`, lastModified: l.refreshedAt, priority: 0.8 })),
    ...parks.map((p) => ({ url: `${base}/parks/${p.slug}` })),
    ...brokers.map((b) => ({ url: `${base}/b/${b.handle}` })),
  ];
}
