"use client";

import Link from "next/link";
import { createLocalList, type ListItem } from "@/lib/local-list";
import { Check, Plus, X } from "lucide-react";

export type CompareItem = ListItem;

/** Up to 4 properties, kept in the browser. */
export const useCompare = createLocalList("audyogh:compare", 4);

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
      className={`chip border py-1.5 transition-colors ${on ? "border-ink bg-ink text-white" : "border-line-strong bg-paper text-ink hover:border-ink/40"} disabled:opacity-50`}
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
