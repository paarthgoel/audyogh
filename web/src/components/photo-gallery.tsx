"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { AssetType } from "@/lib/types";
import { AssetVisual } from "./asset-visual";
import { SafeImage } from "./safe-image";
import { photoUrl } from "@/lib/photos";

/**
 * Listing and park photo mosaic. Tapping a photo opens a full-screen viewer you can swipe
 * through (scroll-snap), instead of dropping the visitor onto a raw image in a new tab.
 */
export function PhotoGallery({
  photos,
  type,
  title,
}: {
  photos?: string[];
  type: AssetType;
  title: string;
}) {
  const [open, setOpen] = useState<number | null>(null);

  if (!photos?.length) {
    return (
      <div>
        <AssetVisual
          type={type}
          className="aspect-[21/9] rounded-[var(--radius-card)]"
          label={`Placeholder for ${title}`}
        />
        <p className="mt-2 text-xs text-muted">
          Photos are added after Audyogh&apos;s site visit. Request a site visit
          to see it in person.
        </p>
      </div>
    );
  }
  const [cover, ...rest] = photos;
  const side = rest.slice(0, 4);
  // 1 photo: wide banner. 2–5: mosaic with the cover on the left (Crexi / Airbnb pattern).
  return (
    <div className="relative">
      <div
        className={`grid h-[300px] gap-2 overflow-hidden rounded-[var(--radius-card)] sm:h-[440px] ${side.length ? "sm:grid-cols-4 sm:grid-rows-2" : ""}`}
      >
        <Tile
          type={type}
          src={cover}
          alt={`Photo of ${title}`}
          priority
          onOpen={() => setOpen(0)}
          className={side.length ? "sm:col-span-2 sm:row-span-2" : ""}
          sizes={side.length ? "(min-width: 640px) 50vw, 100vw" : "100vw"}
        />
        {side.map((src, i) => (
          <Tile
            key={src}
            type={type}
            src={src}
            alt={`Photo ${i + 2} of ${title}`}
            sizes="25vw"
            onOpen={() => setOpen(i + 1)}
            className={`hidden sm:block ${side.length === 1 ? "sm:col-span-2 sm:row-span-2" : side.length === 2 ? "sm:col-span-2" : side.length === 3 && i === 0 ? "sm:col-span-2" : ""}`}
          />
        ))}
      </div>
      {photos.length > 1 && (
        <button
          type="button"
          onClick={() => setOpen(0)}
          className="btn-ghost absolute right-4 bottom-4 bg-paper/95 shadow-md backdrop-blur"
        >
          {photos.length} photos
        </button>
      )}
      {open !== null && (
        <Viewer photos={photos} type={type} title={title} start={open} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}

function Viewer({
  photos,
  type,
  title,
  start,
  onClose,
}: {
  photos: string[];
  type: AssetType;
  title: string;
  start: number;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(start);

  useEffect(() => {
    const d = dialog.current;
    const t = track.current;
    if (!d || !t) return;
    d.showModal();
    t.scrollTo({ left: start * t.clientWidth, behavior: "instant" });
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
      if (d.open) d.close();
    };
  }, [start]);

  const go = (to: number) => {
    const t = track.current;
    if (!t) return;
    const next = Math.max(0, Math.min(photos.length - 1, to));
    t.scrollTo({ left: next * t.clientWidth, behavior: "smooth" });
  };

  return (
    <dialog
      ref={dialog}
      aria-label={`Photos of ${title}`}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none bg-ink p-0 text-white backdrop:bg-ink"
    >
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 bg-gradient-to-b from-ink/80 to-transparent px-4 py-3">
        <p className="text-sm font-semibold tabular-nums" aria-live="polite">
          {index + 1} / {photos.length}
        </p>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          aria-label="Close photos"
          className="grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <div
        ref={track}
        onScroll={(e) => {
          const t = e.currentTarget;
          setIndex(Math.round(t.scrollLeft / t.clientWidth));
        }}
        className="no-scrollbar flex size-full snap-x snap-mandatory overflow-x-auto overscroll-contain"
      >
        {photos.map((src, i) => (
          <div key={src} className="relative size-full shrink-0 snap-center snap-always">
            <SafeImage
              src={src}
              alt={`Photo ${i + 1} of ${title}`}
              fill
              sizes="100vw"
              loading={Math.abs(i - start) <= 1 ? "eager" : "lazy"}
              className="object-contain"
              fallback={
                <AssetVisual type={type} className="size-full" label={`Placeholder for photo ${i + 1} of ${title}`} />
              }
            />
          </div>
        ))}
      </div>
      {photos.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            aria-label="Previous photo"
            className="absolute top-1/2 left-4 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 sm:grid"
          >
            <ChevronLeft className="size-6" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            disabled={index === photos.length - 1}
            aria-label="Next photo"
            className="absolute top-1/2 right-4 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 sm:grid"
          >
            <ChevronRight className="size-6" aria-hidden />
          </button>
        </>
      )}
    </dialog>
  );
}

function Tile({
  type,
  src,
  alt,
  className = "",
  sizes,
  priority = false,
  onOpen,
}: {
  type: AssetType;
  src: string;
  alt: string;
  className?: string;
  sizes: string;
  priority?: boolean;
  onOpen: () => void;
}) {
  return (
    <a
      href={photoUrl(src)}
      aria-label={`${alt}, open full screen`}
      onClick={(e: MouseEvent) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; // keep "open in new tab"
        e.preventDefault();
        onOpen();
      }}
      className={`group/tile relative block min-h-0 overflow-hidden bg-sand ${className}`}
    >
      <SafeImage
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover transition-transform duration-500 group-hover/tile:scale-[1.03]"
        fallback={
          <AssetVisual
            type={type}
            className="size-full"
            label={alt.replace("Photo", "Placeholder for photo")}
          />
        }
      />
    </a>
  );
}
