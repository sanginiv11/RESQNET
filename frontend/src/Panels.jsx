import { useEffect, useRef, useState } from "react";
import {
  Search,
  X,
  LocateFixed,
  MapPin,
  ChevronRight,
  Clock3,
  RadioTower,
  RefreshCw,
  Phone,
  Send,
  CheckCircle2,
  AlertCircle,
  Navigation,
  MapPinned,
  Shield,
  Flame,
  Ambulance,
} from "lucide-react";
import { coordinates, searchPlace, valid } from "./services/locations";
import { apiFetch, preview } from "./services/api";

export function Modal({ title, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <div className="row heading">
          <h2 id="dialog-title">{title}</h2>
          <button className="square" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function LocationPicker({ pick, choose }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  async function locate(gps) {
    setBusy(true);
    setError("");
    try {
      const p = gps
        ? await new Promise((resolve, reject) => {
            const fail = () =>
              reject(
                Error(
                  "GPS unavailable. Check permissions or choose on the map.",
                ),
              );
            if (!navigator.geolocation) return fail();
            navigator.geolocation.getCurrentPosition(
              ({ coords }) =>
                resolve({
                  lat: coords.latitude,
                  lng: coords.longitude,
                  label: "GPS location",
                }),
              fail,
              { timeout: 9000 },
            );
          })
        : await searchPlace(query);
      if (!valid(p)) throw Error("Location outside map bounds.");
      if (mounted.current) pick(p);
    } catch (e) {
      setError(
        e.name === "Error"
          ? e.message
          : "Search unavailable. Try choosing on the map.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <form
        className="input"
        onSubmit={(e) => {
          e.preventDefault();
          locate(false);
        }}
      >
        <Search size={18} />
        <input
          autoFocus
          aria-label="Place or coordinates"
          required
          value={query}
          placeholder="Place or latitude, longitude"
          onChange={(e) => setQuery(e.target.value)}
        />
        <button disabled={busy} className="link">
          Find
        </button>
      </form>
      {busy && <p role="status">Finding location…</p>}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="listrow" disabled={busy} onClick={() => locate(true)}>
        <LocateFixed />
        Use my location
        <ChevronRight />
      </button>
      <button className="listrow" onClick={choose}>
        <MapPinned />
        Choose on map
        <ChevronRight />
      </button>
      <p className="muted">
        Place searches use OpenStreetMap. Use fictional locations for shared
        reports.
      </p>
    </>
  );
}

export function Contacts() {
  return (
    <>
      <p>
        India emergency numbers. These are real phone links. Use them only for a
        genuine emergency.
      </p>
      {[
        ["National emergency", "112", Phone],
        ["Police", "100", Shield],
        ["Fire brigade", "101", Flame],
        ["Ambulance", "102", Ambulance],
      ].map(([label, num, Icon]) => (
        <a key={num} className="listrow" href={"tel:" + num}>
          <Icon />
          {label}
          <strong>{num}</strong>
        </a>
      ))}
      <p className="muted">
        RESQNET cannot contact emergency services for you.
      </p>
    </>
  );
}

export function Services({ items, show, load, status }) {
  return (
    <>
      <p>
        Distances are straight-line estimates from your selected point. Filters
        on the map apply here.
      </p>
      {!preview && (
        <button
          className="secondary"
          disabled={status === "loading"}
          onClick={load}
        >
          <RefreshCw size={16} />
          {status === "loading" ? "Searching…" : "Find OpenStreetMap services"}
        </button>
      )}
      <p role="status" className="muted">
        {
          {
            demo: preview
              ? "Preview uses illustrative services only."
              : "Illustrative markers only. Search to load mapped facilities.",
            failed: "No mapped services available. Showing demo markers.",
            partial: "Some categories are unavailable.",
            ready: "Map listings may be outdated. Availability is unverified.",
          }[status]
        }
      </p>
      {!items.length && <p>No services in this filter. Try All services.</p>}
      {items.map(({ icon: Icon, ...s }, i) => (
        <button className="listrow" key={i} onClick={() => show(s)}>
          <Icon color={s.color} />
          <span>
            {s.name}
            <small>
              {s.short} · {s.distance}
            </small>
          </span>
          <ChevronRight />
        </button>
      ))}
    </>
  );
}

export function Requests({ requests, responders, show, offline, reload }) {
  const [filter, setFilter] = useState("ALL");
  const [q, setQ] = useState("");
  const results = requests.filter(
    (r) =>
      (filter === "ALL" || r.priority === filter) &&
      [r.name, r.description, r.emergencyType, r.id]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  return (
    <>
      {offline && (
        <p role="alert" className="error">
          Feed unavailable. Previously loaded reports may be out of date.
        </p>
      )}
      <div className="row">
        <div className="input">
          <Search size={16} />
          <input
            placeholder="Search reports"
            aria-label="Search reports"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <button className="square" title="Refresh reports" onClick={reload}>
          <RefreshCw />
        </button>
      </div>
      <div className="priorities">
        {["ALL", "CRITICAL", "HIGH", "MEDIUM"].map((p) => (
          <button
            key={p}
            onClick={() => setFilter(p)}
            aria-pressed={filter === p}
          >
            {p.toLowerCase()}{" "}
            <b>
              {requests.filter((r) => p === "ALL" || r.priority === p).length}
            </b>
          </button>
        ))}
      </div>
      {!results.length && (
        <p className="empty">
          <RadioTower size={34} />
          No matching demo requests
        </p>
      )}
      {results.map((r) => {
        const unit = responders.find((s) => s.request_id === r.id);
        return (
          <article key={r.id}>
            <div className="row">
              <b>
                #{r.id} · {r.emergencyType}
              </b>
              <small className={"priority " + r.priority}>{r.priority}</small>
            </div>
            <p>{r.description}</p>
            <small>
              {r.name} · {r.timestamp}
            </small>
            {unit && (
              <p>
                {unit.service_name} · {unit.status} (simulation)
              </p>
            )}
            {valid(r) && (
              <button className="link" onClick={() => show(r)}>
                <MapPin size={14} />
                View on map
              </button>
            )}
          </article>
        );
      })}
    </>
  );
}

export function Review({ point, type, description, complete, lock }) {
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const name =
      new FormData(e.currentTarget).get("name").trim() || "Demo user";
    setSending(true);
    lock(true);
    try {
      const response = await apiFetch("/request-help", {
        method: "POST",
        signal: AbortSignal.timeout(25000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description,
          lat: point.lat,
          lng: point.lng,
          emergencyType: type,
        }),
      });
      if (!response.ok) throw Error();
      const data = await response.json();
      if (!data.id) throw Error();
      complete({ ...data, until: Date.now() + data.eta_minutes * 60000 });
    } catch {
      setError("Could not confirm submission. Check Requests before retrying.");
    } finally {
      setSending(false);
      lock(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <p className="warning">
        <AlertCircle size={19} />
        {preview
          ? "Preview reports stay in this tab until refresh. No help will be sent."
          : "This publishes your coordinates and text to a public demo. Use fictional details only. No help will be sent."}
      </p>
      <h3>{type}</h3>
      <p>
        <Navigation size={14} /> {point.label} · {coordinates(point)}
      </p>
      <p>{description}</p>
      <label>
        Display alias (optional)
        <input name="name" maxLength="40" placeholder="Demo user" />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="primary" disabled={sending}>
        <Send size={18} />
        {sending ? "Submitting…" : "Submit demo request"}
      </button>
    </form>
  );
}

export function Receipt({ receipt, view }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const remaining = Math.max(0, Math.ceil((receipt.until - now) / 1000));
  return (
    <>
      <CheckCircle2 size={36} color="var(--teal)" />
      <h3>
        Request #{receipt.id} · {receipt.priority} priority
      </h3>
      <p>
        <Clock3 size={16} />{" "}
        {remaining
          ? "Simulated ETA " +
            Math.floor(remaining / 60) +
            ":" +
            String(remaining % 60).padStart(2, "0")
          : "Simulation timer finished"}
      </p>
      <p>No responders were contacted.</p>
      <button className="secondary" onClick={view}>
        View requests <ChevronRight size={16} />
      </button>
    </>
  );
}
