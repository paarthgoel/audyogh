"use client";

import Image, { type ImageProps } from "next/image";
import { useState, type ReactNode } from "react";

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
  return <Image {...props} alt={props.alt} onError={() => setFailed(true)} />;
}
