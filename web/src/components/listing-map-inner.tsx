"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer, ZoomControl, useMap } from "react-leaflet";
import Link from "next/link";
import { setHovered, useHovered } from "@/lib/map-hover";

export interface MapPin {
  id: string;
  slug: string;
  title: string;
  price: string;
  lat: number;
  lng: number;
  photo?: string;
  subtitle?: string;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const pillIcon = (label: string, active: boolean) =>
  L.divIcon({
    className: "",
    html: `<span style="display:inline-block;transform:translate(-50%,-100%) scale(${active ? 1.12 : 1});transform-origin:bottom center;white-space:nowrap;background:${active ? "#f2581f" : "#0b0f14"};color:#fff;font:600 12px/1 var(--font-geist-sans),system-ui;padding:7px 10px;border-radius:999px;box-shadow:0 2px 10px rgba(0,0,0,.25);border:2px solid #fff;transition:transform .15s">${esc(label)}</span>`,
    iconSize: [0, 0],
  });

// Above this many pins, price labels overlap into an unreadable blob, so pins become dots (details in the popup).
const DENSE = 60;
const dotIcon = (active: boolean) =>
  L.divIcon({
    className: "",
    html: `<span style="display:block;width:${active ? 18 : 12}px;height:${active ? 18 : 12}px;transform:translate(-50%,-50%);border-radius:999px;background:${active ? "#0b0f14" : "#f2581f"};border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35)"></span>`,
    iconSize: [0, 0],
  });

export default function ListingMapInner({ pins, refHandle }: { pins: MapPin[]; refHandle?: string }) {
  const hovered = useHovered();
  const center: [number, number] = pins.length
    ? [pins.reduce((s, p) => s + p.lat, 0) / pins.length, pins.reduce((s, p) => s + p.lng, 0) / pins.length]
    : [21.5, 78.5];
  const dense = pins.length > DENSE;
  const bounds = pins.length > 1 ? L.latLngBounds(pins.map((p) => [p.lat, p.lng])) : undefined;
  // Next keeps recently visited pages alive but hidden, and re-attaches them on Back. Leaflet can't
  // re-use a container it was removed from, so each time this page is hidden the map gets a fresh one.
  const [generation, setGeneration] = useState(0);
  useEffect(() => () => setGeneration((g) => g + 1), []);
  return (
    <MapContainer
      key={generation}
      center={center}
      zoom={pins.length === 1 ? 11 : 5}
      bounds={bounds}
      boundsOptions={{ padding: [48, 48], maxZoom: 12 }}
      scrollWheelZoom={false}
      zoomControl={false}
      className="h-full w-full"
    >
      <ZoomControl position="bottomright" />
      <FitToPins pins={pins} />
      {/* OpenStreetMap tiles (desaturated in globals.css): no API key in client code. Move to a paid tile provider before launch traffic. */}
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {pins.map((p) => {
        const active = hovered === p.id;
        return (
          <Marker
            key={p.id}
            position={[p.lat, p.lng]}
            icon={dense ? dotIcon(active) : pillIcon(p.price, active)}
            zIndexOffset={active ? 1000 : 0}
            eventHandlers={{ mouseover: () => setHovered(p.id), mouseout: () => setHovered(null) }}
          >
            <Popup closeButton={false}>
              <PinCard pin={p} refHandle={refHandle} />
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

function PinCard({ pin: p, refHandle }: { pin: MapPin; refHandle?: string }) {
  const [broken, setBroken] = useState(false);
  const body = (
    <>
      {p.photo && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element -- Leaflet popups render outside the page's image layout
        <img src={p.photo} alt="" className="h-32 w-full rounded-t-[14px] object-cover" loading="lazy" onError={() => setBroken(true)} />
      ) : (
        <span className="block h-2 rounded-t-[14px] bg-[#f2581f]" />
      )}
      <span className="block p-3">
        <span className="block text-sm font-semibold text-[#0b0f14]">{p.price}</span>
        <span className="mt-0.5 line-clamp-2 block text-[13px] leading-snug text-[#1c232c]">{p.title}</span>
        {p.subtitle && <span className="mt-1 block text-xs text-[#5f6873]">{p.subtitle}</span>}
      </span>
    </>
  );
  return p.slug ? (
    <Link href={`/listings/${p.slug}${refHandle ? `?ref=${refHandle}` : ""}`} className="block !text-inherit no-underline">
      {body}
    </Link>
  ) : (
    <div>{body}</div>
  );
}

/** Re-measure and fit once the container has its real size (sticky and lazily loaded maps mount at 0×0), and whenever the pins change. */
function FitToPins({ pins }: { pins: MapPin[] }) {
  const map = useMap();
  const key = pins.map((p) => p.id).join(",");
  useEffect(() => {
    // No animation: an animated zoom that finishes after the user has navigated away
    // throws "_leaflet_pos" errors because the map's panes are already gone.
    const alive = () => map.getContainer().isConnected;
    const fit = () => {
      if (!alive()) return;
      map.invalidateSize({ animate: false });
      if (pins.length > 1) map.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng])), { padding: [56, 56], maxZoom: 12, animate: false });
      else if (pins.length === 1) map.setView([pins[0].lat, pins[0].lng], 11, { animate: false });
    };
    const t = setTimeout(fit, 50);
    const ro = new ResizeObserver(() => alive() && map.invalidateSize({ animate: false }));
    ro.observe(map.getContainer());
    return () => {
      clearTimeout(t);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refit only when the set of pins changes
  }, [map, key]);
  return null;
}
