import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
  Polyline,
} from "react-leaflet";
import L from "leaflet";
import {
  Layers,
  LocateFixed,
  Plus,
  Minus,
  Maximize2,
  Minimize2,
  MapPin,
  ChevronUp,
  Navigation,
  RadioTower,
} from "lucide-react";
import { categories, coordinates, valid } from "./services/locations";
import "leaflet/dist/leaflet.css";

// Static marker artwork keeps API data out of Leaflet's HTML strings.
const glyphs = {
  hospitals: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z",
  "fire-stations":
    "M12 22C1 21 3 11 8 8c-1 3 0 4 1 4 4-4 2-9 1-10 8 3 11 10 9 15-1 3-3 5-7 5Z",
  "police-stations": "M12 2 21 6v6q0 6-9 10-9-4-9-10V6Zm-3 10 2 2 4-4",
  incident: "M5 17v-5a7 7 0 1 1 14 0v5M3 20h18M12 1v1M2 4l2 2m16 0 2-2",
  responder: "M2 18V5h12v5h5l3 5v3H2M8 8v6m-3-3h6M6 18v2m12-2v2",
};
function marker(key, color) {
  const svg = `<svg width="19" height="19" viewBox="0 0 24 24"><path d="${glyphs[key]}" stroke="white" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-width="2.4"/></svg>`;
  return L.divIcon({
    className: "map-icon",
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -21],
    html: `<span style="background:${color}">${svg}</span>`,
  });
}
const selected = L.divIcon({
  className: "point",
  iconSize: [22, 22],
  html: "<i></i>",
});
const incident = marker("incident", "#953b74");
const unit = marker("responder", "#008980");
const icons = Object.fromEntries(
  categories.map((c) => [c.key, marker(c.key, c.color)]),
);
function Controls({ onPick, focus }) {
  const map = useMapEvents({
    click(e) {
      const p = e.latlng.wrap();
      if (valid(p)) onPick({ lat: p.lat, lng: p.lng, label: coordinates(p) });
    },
  });
  useEffect(() => {
    const observer = new ResizeObserver(() =>
      map.invalidateSize({ pan: true }),
    );
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  useEffect(() => {
    const target = [focus.lat, focus.lng];
    map.setView(target, focus.zoom || map.getZoom(), {
      animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
  }, [map, focus]);
  return null;
}
export default function MapView({
  point,
  focus,
  onPick,
  items,
  filter,
  setFilter,
  openList,
  expanded,
  setExpanded,
  requests,
  responders,
  onCenter,
  choosing,
  finish,
}) {
  const [map, setMap] = useState(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  return (
    <section className="mapwrap" aria-label="Response map">
      <MapContainer
        ref={setMap}
        center={[point.lat, point.lng]}
        zoom={13}
        minZoom={3}
        maxZoom={19}
        zoomControl={false}
        worldCopyJump
      >
        <TileLayer
          key={retry}
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          eventHandlers={{
            tileerror: () => setFailed(true),
            tileload: () => setFailed(false),
          }}
        />
        <Controls onPick={onPick} focus={focus} />
        {items.map((s, i) => (
          <Marker
            key={s.name + s.lat + s.lng + i}
            position={[s.lat, s.lng]}
            icon={icons[s.key]}
            title={s.name}
          >
            <Popup>
              <strong>{s.name}</strong>
              <br />
              {s.sample ? "Simulated service" : s.short + " · OpenStreetMap"}
              <br />
              {s.distance} away
              <button
                className="poplink"
                onClick={() =>
                  onPick({ lat: s.lat, lng: s.lng, label: s.name })
                }
              >
                Set as location
              </button>
            </Popup>
          </Marker>
        ))}
        {requests.filter(valid).map((r) => (
          <Marker key={r.id} icon={incident} position={[r.lat, r.lng]}>
            <Popup>
              Demo #{r.id} · {r.emergencyType}
              <br />
              {r.priority} priority
            </Popup>
          </Marker>
        ))}
        {responders.map((r) => {
          const p = { lat: r.current_lat, lng: r.current_lng },
            dest = { lat: r.destination_lat, lng: r.destination_lng };
          if (!valid(p) || !valid(dest)) return null;
          return (
            <Polyline
              key={r.id}
              positions={[
                [p.lat, p.lng],
                [dest.lat, dest.lng],
              ]}
              pathOptions={{
                className: "route",
                color: "#00877f",
                dashArray: "5 9",
                weight: 3,
              }}
              interactive={false}
            >
              <Marker icon={unit} position={[p.lat, p.lng]}>
                <Popup>
                  {r.service_name} · simulated
                  <br />
                  Request #{r.request_id} · {r.status}
                </Popup>
              </Marker>
            </Polyline>
          );
        })}
        {!requests.some(
          (r) => valid(r) && L.latLng(point).distanceTo(r) < 1,
        ) && (
          <Marker
            icon={selected}
            zIndexOffset={1500}
            title="Selected location"
            position={[point.lat, point.lng]}
          >
            <Popup>{point.label}</Popup>
          </Marker>
        )}
      </MapContainer>
      <div className="filters float">
        {[
          { key: "all", icon: Layers, title: "All services" },
          ...categories,
        ].map(({ key, icon: Icon, title, color }) => (
          <button
            key={key}
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
          >
            <Icon size={16} color={filter === key ? "currentColor" : color} />
            {title}
          </button>
        ))}
      </div>
      <button
        className="expand float square"
        title={expanded ? "Exit full map" : "Full map"}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <Minimize2 /> : <Maximize2 />}
      </button>
      <div className="tools">
        <button
          title="Recenter map"
          className="square float"
          onClick={onCenter}
        >
          <LocateFixed />
        </button>
        <div className="float">
          <button
            title="Zoom in"
            className="square"
            onClick={() => map?.zoomIn()}
          >
            <Plus />
          </button>
          <button
            title="Zoom out"
            className="square"
            onClick={() => map?.zoomOut()}
          >
            <Minus />
          </button>
        </div>
      </div>
      {failed && (
        <span role="status" className="tileError float">
          Map tiles unavailable.{" "}
          <button className="link" onClick={() => setRetry(retry + 1)}>
            Retry
          </button>
        </span>
      )}
      {choosing ? (
        <button className="confirm float" onClick={finish}>
          <MapPin size={18} />
          Use this location
        </button>
      ) : (
        <>
          <button className="near float" onClick={openList}>
            <RadioTower size={18} /> Nearby services <b>{items.length}</b>
            <ChevronUp size={16} />
          </button>
          <span className="mapnote float">
            <Navigation size={14} />
            {items.some((s) => s.sample) ? "Demo markers" : "Service map"} · Tap
            map to move pin
          </span>
        </>
      )}
    </section>
  );
}
