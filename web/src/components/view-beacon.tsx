"use client";

import { useEffect } from "react";
import { recordViewAction } from "@/lib/actions";

/** Records one view per browser per day after the page is actually seen (not on prefetch). */
export function ViewBeacon({ listingId, refHandle }: { listingId: string; refHandle?: string }) {
  useEffect(() => {
    const t = setTimeout(() => void recordViewAction(listingId, refHandle), 1500);
    return () => clearTimeout(t);
  }, [listingId, refHandle]);
  return null;
}
