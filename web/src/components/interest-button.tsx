"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleInterestAction } from "@/lib/actions";
import { SOCIAL_PROOF_MIN } from "@/lib/constants";

export function InterestButton({
  listingId,
  initialInterested,
  initialCount,
  refHandle,
  disabledReason,
}: {
  listingId: string;
  initialInterested: boolean;
  initialCount: number;
  refHandle?: string;
  disabledReason?: string;
}) {
  const [state, setState] = useState({ interested: initialInterested, count: initialCount });
  const [optimistic, setOptimistic] = useOptimistic(state);
  const [pending, start] = useTransition();

  const onClick = () =>
    start(async () => {
      setOptimistic({ interested: !state.interested, count: state.count + (state.interested ? -1 : 1) });
      setState(await toggleInterestAction(listingId, refHandle));
    });

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onClick}
        disabled={pending || !!disabledReason}
        title={disabledReason}
        aria-pressed={optimistic.interested}
        className={`btn border ${optimistic.interested ? "border-accent bg-accent-50 text-accent-600" : "border-line bg-paper text-ink hover:border-accent/50"}`}
      >
        <Heart className={`size-4 ${optimistic.interested ? "fill-current" : ""}`} aria-hidden />
        {optimistic.interested ? "You're interested" : "I'm interested"}
      </button>
      <span className="text-sm text-muted" aria-live="polite">
        {optimistic.count >= SOCIAL_PROOF_MIN ? (
          <>
            <strong className="text-ink">{optimistic.count}</strong> businesses interested
          </>
        ) : (
          "Be among the first to show interest"
        )}
      </span>
    </div>
  );
}
