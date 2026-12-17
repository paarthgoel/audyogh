"use client";

import { useEffect, useState } from "react";

/**
 * Phone-only bar pinned to the bottom of a listing: price, a short summary and "Enquire".
 * It hides while the contact form or the footer is on screen, so it never covers either.
 */
export function MobileContactBar({ price, summary }: { price: string; summary: string }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const targets = [document.getElementById("contact"), document.querySelector("footer")].filter(
      (el): el is HTMLElement => !!el,
    );
    if (!targets.length) return;
    const showing = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) showing.add(e.target);
        else showing.delete(e.target);
      }
      setHidden(showing.size > 0);
    });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <div
      data-mobile-contact-bar=""
      aria-hidden={hidden}
      inert={hidden}
      className={`fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-paper/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl transition-transform duration-200 lg:hidden ${hidden ? "translate-y-full" : ""}`}
    >
      <div className="min-w-0">
        <p className="truncate font-bold">{price}</p>
        {summary && <p className="truncate text-xs text-muted">{summary}</p>}
      </div>
      <a href="#contact" className="btn-primary ml-auto shrink-0">
        Enquire
      </a>
    </div>
  );
}
