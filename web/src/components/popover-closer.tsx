"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * Menus and filter pills are <details data-popover> so they work before JavaScript loads.
 * This adds the behaviour people expect once it has:
 * - picking an option in a single-choice popover (data-autoapply) applies it and closes;
 * - tapping a link inside, tapping outside, Escape, or opening another popover closes it;
 * - moving to another page closes everything (the header stays mounted between pages).
 */
export function PopoverCloser() {
  const pathname = usePathname();
  const search = useSearchParams();

  useEffect(() => {
    const open = () => [...document.querySelectorAll<HTMLDetailsElement>("details[data-popover][open]")];
    const closeAll = (except?: Element | null) => open().forEach((d) => d !== except && d.removeAttribute("open"));

    // Outside taps close on press. Links inside close on click: closing on press would hide
    // the link before the tap completes, and the navigation would never happen.
    const onPointer = (e: PointerEvent) => closeAll((e.target as Element).closest("details[data-popover]"));
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element;
      if (target.closest("a[href]")) target.closest("details[data-popover]")?.removeAttribute("open");
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !open().length) return;
      const last = open().at(-1);
      closeAll();
      last?.querySelector("summary")?.focus();
    };
    const onChange = (e: Event) => {
      const el = e.target as HTMLInputElement | HTMLSelectElement;
      const pop = el.closest<HTMLDetailsElement>("details[data-popover][data-autoapply]");
      if (!pop || !el.form) return;
      pop.removeAttribute("open");
      el.form.requestSubmit();
    };
    // Opening one popover closes the others (keyboard users open them without a pointer).
    const onToggle = (e: Event) => {
      const d = e.target as HTMLDetailsElement;
      if (d.matches?.("details[data-popover]") && d.open) closeAll(d);
    };

    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    document.addEventListener("change", onChange);
    document.addEventListener("toggle", onToggle, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("change", onChange);
      document.removeEventListener("toggle", onToggle, true);
    };
  }, []);

  // New page or new filters: nothing should still be open.
  useEffect(() => {
    document.querySelectorAll("details[data-popover][open]").forEach((d) => d.removeAttribute("open"));
  }, [pathname, search]);

  return null;
}
