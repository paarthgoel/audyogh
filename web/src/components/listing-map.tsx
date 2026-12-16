"use client";

import dynamic from "next/dynamic";
import type { MapPin } from "./listing-map-inner";

const Inner = dynamic(() => import("./listing-map-inner"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center bg-[#eef0ed] text-sm text-muted">Loading map…</div>,
});

export function ListingMap({ pins, refHandle, className = "h-[520px]", flush = false }: { pins: MapPin[]; refHandle?: string; className?: string; flush?: boolean }) {
  return (
    <div className={`overflow-hidden ${flush ? "" : "rounded-[var(--radius-card)] border border-line"} ${className}`}>
      <Inner pins={pins} refHandle={refHandle} />
    </div>
  );
}

export type { MapPin };
