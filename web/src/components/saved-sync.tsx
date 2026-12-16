"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSaved } from "./saved";

/** The shortlist lives in the browser; keep the page URL (which the server reads) in step with it. */
export function SavedSync({ ids }: { ids: string[] }) {
  const { items } = useSaved();
  const router = useRouter();
  const want = items.map((i) => i.id).join(",");
  useEffect(() => {
    if (want !== ids.join(",")) router.replace(want ? `/saved?ids=${want}` : "/saved");
  }, [want, ids, router]);
  return null;
}
