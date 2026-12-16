"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { createLocalList, type ListItem } from "@/lib/local-list";

/** Shortlist kept in the browser: no account needed to save properties. */
export const useSaved = createLocalList("audyogh:saved", 50);

export function SaveButton({ item, variant = "overlay" }: { item: ListItem; variant?: "overlay" | "inline" }) {
  const { has, toggle } = useSaved();
  const on = has(item.id);
  const label = on ? `Remove ${item.title} from saved` : `Save ${item.title}`;
  if (variant === "inline") {
    return (
      <button type="button" onClick={() => toggle(item)} aria-pressed={on} aria-label={label} className="btn-ghost">
        <Heart className={`size-4 ${on ? "fill-accent text-accent" : ""}`} aria-hidden /> {on ? "Saved" : "Save"}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(item);
      }}
      aria-pressed={on}
      aria-label={label}
      className="grid size-9 place-items-center rounded-full bg-paper/95 text-ink shadow-sm backdrop-blur transition-transform hover:scale-105 active:scale-95"
    >
      <Heart className={`size-[18px] ${on ? "fill-accent text-accent" : ""}`} strokeWidth={2} aria-hidden />
    </button>
  );
}

export function SavedLink() {
  const { items } = useSaved();
  return (
    <Link href={items.length ? `/saved?ids=${items.map((i) => i.id).join(",")}` : "/saved"} className="btn-quiet relative px-2.5" aria-label={`Saved properties (${items.length})`}>
      <Heart className="size-5" aria-hidden />
      {items.length > 0 && (
        <span className="absolute top-0.5 right-0.5 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">{items.length}</span>
      )}
    </Link>
  );
}
