"use client";

import { useSyncExternalStore } from "react";

/** Which listing is hovered, shared between result cards and map pins. */
let current: string | null = null;
const listeners = new Set<() => void>();

export function setHovered(id: string | null) {
  if (id === current) return;
  current = id;
  listeners.forEach((l) => l());
}

export function useHovered() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
    () => null,
  );
}
