import { Check, CircleHelp, Minus, X } from "lucide-react";
import type { Fit, FitItem, FitStatus } from "@/lib/brief";

const ICON: Record<FitStatus, typeof Check> = { pass: Check, partial: Minus, fail: X, unknown: CircleHelp };
const TONE: Record<FitStatus, string> = {
  pass: "bg-ok-50 text-ok",
  partial: "bg-warn-50 text-warn",
  fail: "bg-red-50 text-red-700",
  unknown: "bg-ink/5 text-muted",
};
const WORD: Record<FitStatus, string> = { pass: "matches", partial: "partly matches", fail: "doesn't match", unknown: "not stated" };

/** Score bar: green when strong, amber when middling, grey when weak. Width is the score. */
export function FitBar({ fit, className = "" }: { fit: Fit; className?: string }) {
  const tone = fit.score >= 75 ? "bg-ok" : fit.score >= 50 ? "bg-warn" : "bg-ink/30";
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="w-[4.5rem] shrink-0 text-sm font-bold tabular-nums">
        {fit.score}% <span className="font-medium text-muted">fit</span>
      </span>
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/8" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={fit.score} aria-label="Fit with your brief">
        <span className={`block h-full origin-left animate-[grow_0.6s_ease-out] rounded-full ${tone}`} style={{ width: `${fit.score}%` }} />
      </span>
    </div>
  );
}

/** One compact chip per criterion; the full reason is in the title and for screen readers. */
export function FitChips({ items }: { items: FitItem[] }) {
  return (
    <ul className="flex flex-wrap gap-1">
      {items.map((i) => {
        const Icon = ICON[i.status];
        return (
          <li key={i.key} title={i.detail} className={`chip gap-0.5 px-1.5 py-0.5 text-[11px] ${TONE[i.status]}`}>
            <Icon className="size-3" strokeWidth={2.5} aria-hidden />
            {i.label}
            <span className="sr-only">: {WORD[i.status]}. {i.detail}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** Full breakdown for the listing page. */
export function FitBreakdown({ fit, backHref }: { fit: Fit; backHref: string }) {
  return (
    <section aria-label="How this fits your brief" className="mt-6 rounded-[var(--radius-card)] p-5 ring-1 ring-accent/30">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold">How this fits your brief</p>
        <a href={backHref} className="link text-sm">Back to your matches</a>
      </div>
      <FitBar fit={fit} className="mt-3" />
      <ul className="mt-4 divide-y divide-line">
        {fit.items.map((i) => {
          const Icon = ICON[i.status];
          return (
            <li key={i.key} className="flex items-start gap-3 py-2.5 text-sm">
              <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${TONE[i.status]}`}>
                <Icon className="size-3" strokeWidth={2.5} aria-hidden />
              </span>
              <span className="w-24 shrink-0 font-semibold">{i.label}</span>
              <span className="text-ink/80">
                {i.detail}
                {i.status === "unknown" && <span className="text-muted"> · ask the lister</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
