import { apiFetch } from "./api.js";
import {
  Cross,
  Flame,
  Shield,
  HeartPulse,
  CarFront,
  Waves,
  Activity,
  Ellipsis,
  LifeBuoy,
} from "lucide-react";
export const start = { lat: 18.5204, lng: 73.8567, label: "Pune, Maharashtra" };
export const types = {
  Medical: HeartPulse,
  Fire: Flame,
  Accident: CarFront,
  Flood: Waves,
  Earthquake: Activity,
  Other: Ellipsis,
  Drowning: LifeBuoy,
};
export const categories = [
  {
    icon: Cross,
    key: "hospitals",
    title: "Hospitals",
    short: "Hospital",
    color: "#e94756",
  },
  {
    icon: Flame,
    key: "fire-stations",
    title: "Fire",
    short: "Fire station",
    color: "#ed842a",
  },
  {
    icon: Shield,
    key: "police-stations",
    title: "Police",
    short: "Police station",
    color: "#386fda",
  },
];
export function valid(p) {
  return (
    Number.isFinite(p?.lat) &&
    Number.isFinite(p.lng) &&
    Math.abs(p.lat) <= 85.0511 &&
    Math.abs(p.lng) <= 180
  );
}
export function coordinates(p) {
  return p.lat.toFixed(5) + ", " + p.lng.toFixed(5);
}
export function samples(p) {
  return [
    [0, 1.55, -1.8],
    [1, -1.12, -2.36],
    [2, 1.02, 2.47],
    [0, -1.58, 1.6],
    [2, -0.44, -1.22],
    [1, 1.9, 0.48],
    [0, 0.14, 1.28],
    [2, -2.22, -0.63],
    [0, 0.55, -3.48],
    [1, -0.76, 3.56],
  ]
    .map(([i, y, x], n) => ({
      ...categories[i],
      lat: p.lat + y / 100,
      lng: p.lng + x / 100,
      name: "Demo " + categories[i].short.toLowerCase() + " " + (n + 1),
      sample: true,
    }))
    .filter(valid);
}
export async function nearby(p, signal) {
  const groups = await Promise.allSettled(
    categories.map(async (cat) => {
      const response = await apiFetch("/nearby/" + cat.key, {
        method: "POST",
        signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lat: p.lat, lng: p.lng }),
      });
      if (!response.ok) throw Error();
      return (await response.json())
        .filter(
          (s) =>
            valid(s) &&
            !s.sample &&
            !["1234567890", "0987654321"].includes(s.phone) &&
            !(
              ["100", "101"].includes(s.phone) &&
              [
                "Central Fire Station",
                "North Fire Station",
                "Central Police Station",
                "North Police Station",
              ].includes(s.name)
            ),
        )
        .map((s) => ({ ...s, ...cat }));
    }),
  );
  return {
    items: groups.flatMap((g) => g.value || []),
    partial: groups.some((g) => g.status === "rejected"),
  };
}
export async function searchPlace(input) {
  const q = input.trim();
  if (!q) throw Error("Enter a place or coordinates.");
  if (/^[-+\d.,\s]+$/.test(q) && q.includes(",")) {
    const parts = q.split(",").map((s) => s.trim());
    const p = { lat: Number(parts[0]), lng: Number(parts[1]) };
    if (parts.length !== 2 || parts.includes("") || !valid(p))
      throw Error("Use latitude, longitude within map bounds.");
    return { ...p, label: coordinates(p) };
  }
  if (/^pune(, maharashtra)?$/i.test(q)) return start;
  const res = await fetch(
    "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" +
      encodeURIComponent(q),
    { signal: AbortSignal.timeout(10000) },
  );
  if (!res.ok) throw Error("Search unavailable. Select a point on the map.");
  const [hit] = await res.json();
  const p = { lat: Number(hit?.lat), lng: Number(hit?.lon) };
  if (!valid(p))
    throw Error("No match. Try a city name or choose a point on the map.");
  return { ...p, label: hit.display_name };
}
