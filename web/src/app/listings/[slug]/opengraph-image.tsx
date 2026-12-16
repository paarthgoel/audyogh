import { ImageResponse } from "next/og";
import { ASSET_TYPES, DEAL_TYPES, VERIFICATION_LEVELS } from "@/lib/constants";
import { formatArea, priceLabel } from "@/lib/format";
import { getListingBySlug } from "@/lib/store";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Audyogh listing";

/** The WhatsApp/LinkedIn preview card: price, size, power and verification visible before anyone clicks. */
export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = await getListingBySlug(slug);
  if (!l || l.status !== "published") {
    return new ImageResponse(<div style={{ display: "flex", width: "100%", height: "100%", background: "#0b3b52", color: "white", fontSize: 64, alignItems: "center", justifyContent: "center" }}>audyogh</div>, size);
  }
  const facts = [formatArea(l.area.value, l.area.unit), l.specs.powerKva ? `${l.specs.powerKva} kVA` : null, `${l.city}, ${l.state}`].filter(Boolean) as string[];
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: "#0b3b52", color: "white", padding: 64, justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 16, fontSize: 28 }}>
          <span style={{ background: "#e85d27", padding: "8px 18px", borderRadius: 999 }}>{DEAL_TYPES[l.dealType]}</span>
          <span style={{ background: "rgba(255,255,255,0.14)", padding: "8px 18px", borderRadius: 999 }}>{ASSET_TYPES[l.assetType].label}</span>
          {l.verification.level > 0 && (
            <span style={{ background: "#e7f5ee", color: "#0f7a50", padding: "8px 18px", borderRadius: 999 }}>✓ {VERIFICATION_LEVELS[l.verification.level].label}</span>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 58, fontWeight: 700, lineHeight: 1.1 }}>{l.title}</div>
          <div style={{ fontSize: 40, color: "#ffb08a", fontWeight: 700 }}>{priceLabel(l)}</div>
          <div style={{ fontSize: 30, color: "rgba(255,255,255,0.8)" }}>{facts.join("  ·  ")}</div>
        </div>
        <div style={{ fontSize: 30, fontWeight: 700 }}>audyogh</div>
      </div>
    ),
    size,
  );
}
