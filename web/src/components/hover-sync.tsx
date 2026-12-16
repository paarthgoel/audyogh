"use client";

import { setHovered, useHovered } from "@/lib/map-hover";

/** Wraps a result card: hovering it highlights the pin, and a hovered pin highlights the card. */
export function HoverSync({ id, children }: { id: string; children: React.ReactNode }) {
  const hovered = useHovered();
  return (
    <div
      onMouseEnter={() => setHovered(id)}
      onMouseLeave={() => setHovered(null)}
      onFocus={() => setHovered(id)}
      onBlur={() => setHovered(null)}
      data-active={hovered === id || undefined}
      className="group/sync rounded-[var(--radius-card)] transition-shadow data-active:ring-2 data-active:ring-ink data-active:ring-offset-8"
    >
      {children}
    </div>
  );
}
