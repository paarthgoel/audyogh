"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Check, Plus, X } from "lucide-react";

export interface CompareItem {
  id: string;
  slug: string;
  title: string;
}

const KEY = "audyogh:compare";
const MAX = 4;
const listeners = new Set<() => void>();
let cache: CompareItem[] | null = null;
const EMPTY: CompareItem[] = [];

function read(): CompareItem[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "[]") as CompareItem[];
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: CompareItem[]) {
  cache = items;
  localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCompare() {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  return {
    items,
    has: (id: string) => items.some((i) => i.id === id),
    toggle: (item: CompareItem) => {
      const cur = read();
      if (cur.some((i) => i.id === item.id)) write(cur.filter((i) => i.id !== item.id));
      else if (cur.length < MAX) write([...cur, item]);
    },
    remove: (id: string) => write(read().filter((i) => i.id !== id)),
    clear: () => write([]),
    full: items.length >= MAX,
  };
}

export function CompareToggle(item: CompareItem) {
  const { has, toggle, full } = useCompare();
  const on = has(item.id);
  return (
    <button
      type="button"
      onClick={() => toggle(item)}
      disabled={!on && full}
      aria-pressed={on}
      title={!on && full ? "You can compare up to 4 properties" : undefined}
      className={`chip border transition-colors ${on ? "border-navy bg-navy text-white" : "border-line bg-paper text-ink hover:border-ink/30"} disabled:opacity-50`}
    >
      {on ? <Check className="size-3.5" aria-hidden /> : <Plus className="size-3.5" aria-hidden />}
      Compare
    </button>
  );
}

export function CompareTray() {
  const { items, remove, clear } = useCompare();
  if (!items.length) return null;
  return (
    <div className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-2xl bg-ink p-3 text-white shadow-2xl sm:inset-x-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="px-1 text-sm font-semibold">Compare ({items.length}/4)</span>
        {items.map((i) => (
          <span key={i.id} className="chip max-w-48 bg-white/10 text-white">
            <span className="truncate">{i.title}</span>
            <button type="button" onClick={() => remove(i.id)} aria-label={`Remove ${i.title} from compare`}>
              <X className="size-3.5" />
            </button>
          </span>
        ))}
        <div className="ml-auto flex gap-2">
          <button type="button" onClick={clear} className="rounded-full px-3 py-2 text-sm text-white/70 hover:text-white">
            Clear
          </button>
          <Link href={`/compare?ids=${items.map((i) => i.id).join(",")}`} className="btn-primary" aria-disabled={items.length < 2}>
            Compare now
          </Link>
        </div>
      </div>
    </div>
  );
}
