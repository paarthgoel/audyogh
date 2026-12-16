"use client";

import { useSyncExternalStore } from "react";

export interface ListItem {
  id: string;
  slug: string;
  title: string;
}

const EMPTY: ListItem[] = [];

/** A small list kept in localStorage and shared across components and tabs. */
export function createLocalList(key: string, max = Infinity) {
  const listeners = new Set<() => void>();
  let cache: ListItem[] | null = null;

  const read = (): ListItem[] => {
    if (cache) return cache;
    try {
      cache = JSON.parse(localStorage.getItem(key) ?? "[]") as ListItem[];
    } catch {
      cache = [];
    }
    return cache;
  };
  const write = (items: ListItem[]) => {
    cache = items;
    localStorage.setItem(key, JSON.stringify(items));
    listeners.forEach((l) => l());
  };
  const subscribe = (cb: () => void) => {
    listeners.add(cb);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cache = null;
        cb();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", onStorage);
    };
  };

  return function useList() {
    const items = useSyncExternalStore(subscribe, read, () => EMPTY);
    return {
      items,
      has: (id: string) => items.some((i) => i.id === id),
      toggle: (item: ListItem) => {
        const cur = read();
        if (cur.some((i) => i.id === item.id)) write(cur.filter((i) => i.id !== item.id));
        else if (cur.length < max) write([...cur, item]);
      },
      remove: (id: string) => write(read().filter((i) => i.id !== id)),
      clear: () => write([]),
      full: items.length >= max,
    };
  };
}
