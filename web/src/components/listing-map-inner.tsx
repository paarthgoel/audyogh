"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import Link from "next/link";

export interface MapPin {
  id: string;
  slug: string;
  title: string;
  price: string;
  lat: number;
  lng: number;
}

const pinIcon = (label: string) =>
  L.divIcon({
    className: "",
    html: `<span style="display:inline-block;transform:translate(-50%,-100%);white-space:nowrap;background:#0b3b52;color:#fff;font:600 12px/1 var(--font-geist-sans),system-ui;padding:6px 9px;border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,.25)">${label.replace(/</g, "&lt;")}</span>`,
    iconSize: [0, 0],
  });

// Above this many pins, price labels overlap into an unreadable blob, so pins become dots (details in the popup).
const DENSE = 60;
const dotIcon = L.divIcon({
  className: "",
  html: `<span style="display:block;width:12px;height:12px;transform:translate(-50%,-50%);border-radius:999px;background:#cc4b18;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35)"></span>`,
  iconSize: [0, 0],
});

export default function ListingMapInner({ pins, refHandle }: { pins: MapPin[]; refHandle?: string }) {
  const center: [number, number] = pins.length
    ? [pins.reduce((s, p) => s + p.lat, 0) / pins.length, pins.reduce((s, p) => s + p.lng, 0) / pins.length]
    : [21.5, 78.5];
  const dense = pins.length > DENSE;
  const bounds = pins.length > 1 ? L.latLngBounds(pins.map((p) => [p.lat, p.lng])) : undefined;
  return (
    <MapContainer
      center={center}
      zoom={pins.length === 1 ? 11 : 5}
      bounds={bounds}
      boundsOptions={{ padding: [40, 40] }}
      scrollWheelZoom={false}
      className="h-full w-full"
    >
      {/* OpenStreetMap tiles: no API key in client code (v1 shipped a Google key). Use a paid tile provider at scale. */}
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {pins.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={dense ? dotIcon : pinIcon(p.price)}>
          <Popup>
            {p.slug ? (
              <Link href={`/listings/${p.slug}${refHandle ? `?ref=${refHandle}` : ""}`} className="font-semibold">
                {p.title}
              </Link>
            ) : (
              <strong>{p.title}</strong>
            )}
            <br />
            {p.price}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
