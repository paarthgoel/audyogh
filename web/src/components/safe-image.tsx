"use client";

import Image, { type ImageProps } from "next/image";
import { useState, type ReactNode } from "react";
import { isBundledPhoto, photoUrl } from "@/lib/photos";

/**
 * next/image that renders `fallback` instead of a broken image when the photo fails to load
 * (for example when the Blob store is unavailable). next/image re-fires errors that happened
 * before hydration, so this also catches photos that failed during the first paint.
 */
export function SafeImage({
  fallback = null,
  ...props
}: ImageProps & { fallback?: ReactNode }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;
  const src = typeof props.src === "string" ? photoUrl(props.src) : props.src;
  const bundled = typeof src === "string" && isBundledPhoto(src);
  return <Image {...props} src={src} unoptimized={props.unoptimized || bundled} alt={props.alt} onError={() => setFailed(true)} />;
}
