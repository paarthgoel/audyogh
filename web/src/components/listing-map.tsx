"use client";

import dynamic from "next/dynamic";
import type { MapPin } from "./listing-map-inner";

const Inner = dynamic(() => import("./listing-map-inner"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center bg-navy-50 text-sm text-muted">Loading map…</div>,
});

export function ListingMap({ pins, refHandle, className = "h-[520px]" }: { pins: MapPin[]; refHandle?: string; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-[var(--radius-card)] border border-line ${className}`}>
      <Inner pins={pins} refHandle={refHandle} />
    </div>
  );
}

export type { MapPin };
