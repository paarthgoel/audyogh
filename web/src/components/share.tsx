"use client";

import { useState } from "react";
import { Copy, Check, Share2 } from "lucide-react";
import { waShare } from "@/lib/format";

/** WhatsApp-first sharing: the link preview (OG image) does the selling inside groups. */
export function ShareButtons({ path, text }: { path: string; text: string }) {
  const [copied, setCopied] = useState(false);
  const url = () => `${window.location.origin}${path}`;
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        className="btn border border-[#1f9d55]/30 bg-[#e9f7ef] text-[#157a41] hover:bg-[#d9f1e3]"
        onClick={() => window.open(waShare(`${text}\n${url()}`), "_blank", "noopener")}
      >
        <Share2 className="size-4" aria-hidden /> Share on WhatsApp
      </button>
      <button
        type="button"
        className="btn-ghost"
        onClick={async () => {
          await navigator.clipboard.writeText(url());
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        }}
      >
        {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
        {copied ? "Link copied" : "Copy link"}
      </button>
    </div>
  );
}
