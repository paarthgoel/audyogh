import { Building2, Factory, LandPlot, Warehouse, Wrench } from "lucide-react";
import type { AssetType } from "@/lib/types";

const STYLE: Record<AssetType, { from: string; to: string; Icon: typeof Factory }> = {
  land: { from: "#d9cfb4", to: "#b7a77d", Icon: LandPlot },
  shed: { from: "#1f5671", to: "#0b3b52", Icon: Factory },
  warehouse: { from: "#3c4a55", to: "#1d2a33", Icon: Warehouse },
  park_plot: { from: "#8fb39a", to: "#4f7d63", Icon: Building2 },
  built_to_suit: { from: "#e9a27f", to: "#cc4b18", Icon: Wrench },
};

/**
 * Placeholder visual until listers upload photos (Vercel Blob in beta).
 * Deliberately not stock photography: fake "photos" would undermine verification.
 */
export function AssetVisual({ type, className = "", label }: { type: AssetType; className?: string; label?: string }) {
  const s = STYLE[type];
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: `linear-gradient(135deg, ${s.from}, ${s.to})` }}
      role="img"
      aria-label={label ?? "Property photo placeholder"}
    >
      <svg className="absolute inset-0 h-full w-full opacity-20" aria-hidden>
        <defs>
          <pattern id={`grid-${type}`} width="22" height="22" patternUnits="userSpaceOnUse">
            <path d="M22 0H0V22" fill="none" stroke="white" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${type})`} />
      </svg>
      <s.Icon className="absolute bottom-3 right-3 size-10 text-white/80" strokeWidth={1.4} aria-hidden />
    </div>
  );
}
