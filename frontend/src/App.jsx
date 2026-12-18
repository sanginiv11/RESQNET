import { useEffect, useState } from "react";
import {
  Map,
  ClipboardList,
  Phone,
  Moon,
  Sun,
  MapPin,
  ChevronDown,
  Check,
  MapPinned,
  Siren,
  FlaskConical,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import L from "leaflet";
import { apiFetch, preview } from "./services/api";
import { start, types, samples, nearby } from "./services/locations";
import City from "./City";
import MapView from "./MapView";
import {
  Modal,
  Contacts,
  Services,
  Requests,
  LocationPicker,
  Review,
  Receipt,
} from "./Panels";
import "./App.css";

const titles = {
  contacts: "Emergency contacts",
  requests: "Requests",
  services: "Nearby services",
  location: "Choose location",
  review: "Review request",
  success: "Demo submitted",
};
function App() {
  const [night, setNight] = useState(
    () => localStorage.getItem("theme") === "dark",
  );
  const [modal, setModal] = useState("");
  const [locked, lock] = useState(false);
  const [point, setPoint] = useState(start);
  const [focus, setFocus] = useState(start);
  const [filter, setFilter] = useState("all");
  const [type, setType] = useState("Medical");
  const [description, setDescription] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [form, setForm] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [feed, setFeed] = useState({
    requests: [],
    responders: [],
    offline: false,
  });
  const [revision, reload] = useState(0);
  const [lookup, setLookup] = useState(null);
  const [result, setResult] = useState(null);
  const close = () => {
    if (!locked) setModal("");
  };
  const onPick = (p) => {
    setSelectedReport(null);
    setPoint(p);
    setFocus(p);
    setLookup(null);
    setFilter("all");
    setModal("");
  };
  const choose = () => {
    setModal("");
    setForm(false);
    setChoosing(true);
    setExpanded(true);
  };
  const finish = () => {
    setExpanded(false);
    setChoosing(false);
    setForm(true);
  };
  const home = () => {
    setExpanded(false);
    setForm(false);
    setChoosing(false);
    setModal("");
    setFocus({ ...point, zoom: 13 });
    setSelectedReport(null);
  };
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !modal) {
        setExpanded(false);
        setChoosing(false);
        setForm(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modal]);
  useEffect(() => {
    let active = true,
      timer;
    const controller = new AbortController();
    async function load() {
      try {
        const [requests, responders] = await Promise.all(
          ["/requests", "/responders"].map(async (path) => {
            const r = await apiFetch(path, {
              signal: AbortSignal.any([
                controller.signal,
                AbortSignal.timeout(16000),
              ]),
            });
            if (!r.ok) throw Error();
            const list = await r.json();
            if (!Array.isArray(list)) throw Error();
            return list;
          }),
        );
        if (active) setFeed({ requests, responders, offline: false });
      } catch {
        if (active) setFeed((f) => ({ ...f, offline: true }));
      }
      if (active) timer = setTimeout(load, 20000);
    }
    load();
    return () => {
      active = false;
      controller.abort();
      clearTimeout(timer);
    };
  }, [revision]);
  useEffect(() => {
    if (!lookup) return;
    const controller = new AbortController();
    nearby(
      lookup,
      AbortSignal.any([controller.signal, AbortSignal.timeout(18000)]),
    ).then((data) => {
      if (!controller.signal.aborted) setResult({ ...data, lookup });
    });
    return () => controller.abort();
  }, [lookup]);
  const current = lookup && result?.lookup === lookup ? result : null;
  const status = !lookup
    ? "demo"
    : !current
      ? "loading"
      : !current.items.length
        ? "failed"
        : current.partial
          ? "partial"
          : "ready";
  const items = (current?.items.length ? current.items : samples(point))
    .filter((s) => filter === "all" || s.key === filter)
    .map((s) => ({ ...s, km: L.latLng(point).distanceTo(s) / 1000 }))
    .sort((a, b) => a.km - b.km)
    .map((s) => ({ ...s, distance: s.km.toFixed(1) + " km" }));
  const show = (s) => {
    setSelectedReport(s.emergencyType ? s.id : null);
    setFocus({ ...s, zoom: 15 });
    setForm(false);
    setModal("");
  };
  return (
    <div
      className={
        "app " +
        (night ? "night " : "") +
        (expanded ? "wide " : "") +
        (form ? "reporting" : "")
      }
    >
      <header>
        <button className="brand" onClick={home} aria-label="RESQNET home">
          <svg
            className="brandmark"
            width="37"
            height="37"
            viewBox="0 0 40 40"
            aria-hidden="true"
          >
            <rect width="40" height="40" rx="12" fill="#e9414c" />
            <path
              d="M4 21h8l4-11 6 21 4-13 3 3h7"
              stroke="white"
              strokeOpacity=".68"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="3"
              fill="none"
            />
            <path
              className="logotrace"
              d="M4 21h8l4-11 6 21 4-13 3 3h7"
              stroke="white"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="3"
              fill="none"
            />
          </svg>
          RESQ<span>NET</span>
        </button>
        <nav>
          {[
            [Map, "Response map", ""],
            [ClipboardList, "Requests", "requests"],
            [Phone, "Contacts", "contacts"],
          ].map(([Icon, text, key]) => (
            <button
              key={text}
              aria-current={key === modal ? "page" : undefined}
              onClick={() => (key ? setModal(key) : home())}
            >
              <Icon size={17} />
              {text}
            </button>
          ))}
        </nav>
        <div className="actions">
          <span className="badge">
            <FlaskConical size={14} />
            Simulation
          </span>
          <button
            className="square"
            aria-label={night ? "Light mode" : "Dark mode"}
            onClick={() => {
              localStorage.setItem("theme", night ? "light" : "dark");
              setNight(!night);
            }}
          >
            {night ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>
      <main>
        <aside>
          <button className="mobile back" onClick={home}>
            <ArrowLeft size={16} />
            Back to map
          </button>
          <City />
          <div className="content">
            <h1>Request assistance</h1>
            <p className="intro">
              Simulation only. No responders will be sent.
            </p>
            <fieldset>
              <legend>Emergency type</legend>
              <div className="grid">
                {Object.entries(types)
                  .slice(0, 6)
                  .map(([name, Icon]) => {
                    const active =
                      type === name ||
                      (name === "Other" && type === "Drowning");
                    return (
                      <button
                        key={name}
                        className={name}
                        aria-pressed={active}
                        onClick={() => setType(name)}
                      >
                        <Icon size={24} />
                        {name}
                        {active && <Check className="check" size={13} />}
                      </button>
                    );
                  })}
              </div>
              {["Other", "Drowning"].includes(type) && (
                <select
                  aria-label="Other emergency type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option>Other</option>
                  <option>Drowning</option>
                </select>
              )}
            </fieldset>
            <div className="row">
              <b>Incident location</b>
              <button className="link" onClick={choose}>
                <MapPinned size={15} />
                Pick on map
              </button>
            </div>
            <button
              className="location"
              onClick={() => setModal("location")}
              title={point.label}
            >
              <MapPin size={18} />
              <span>{point.label}</span>
              <ChevronDown size={17} />
            </button>
            <label htmlFor="details" className="row">
              Incident details<small>{description.length}/300</small>
            </label>
            <textarea
              required
              id="details"
              onInput={(e) =>
                e.target.setCustomValidity(
                  e.target.value.trim() ? "" : "Describe the incident.",
                )
              }
              maxLength="300"
              placeholder="Briefly describe what happened…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <button
              className="primary"
              onClick={() => {
                const input = document.getElementById("details");
                if (input.reportValidity()) setModal("review");
              }}
            >
              <Siren size={21} />
              Review request
            </button>
            {receipt && (
              <button
                className="link receipt"
                onClick={() => setModal("success")}
              >
                View demo receipt #{receipt.id}
              </button>
            )}
            <div className="privacy">
              <ShieldCheck size={15} />
              {preview
                ? "Preview · Reports reset on refresh"
                : "Public demo · Use fictional details only"}
            </div>
          </div>
        </aside>
        <MapView
          {...{
            point,
            focus,
            onPick,
            items,
            filter,
            setFilter,
            expanded,
            choosing,
            finish,
            requests: feed.requests.filter((r) => r.id === selectedReport),
            responders: feed.responders.filter(
              (r) => r.request_id === selectedReport,
            ),
          }}
          setExpanded={choosing ? finish : setExpanded}
          onCenter={() => {
            setSelectedReport(null);
            setFocus({ ...point, zoom: 13 });
          }}
          openList={() => setModal("services")}
        />
        {!choosing && (
          <button
            className="mobile primary start"
            onClick={() => {
              setExpanded(false);
              setForm(true);
            }}
          >
            <Siren />
            Request assistance
          </button>
        )}
      </main>
      {modal && (
        <Modal key={modal} title={titles[modal]} close={close}>
          {modal === "location" && (
            <LocationPicker
              pick={(p) => {
                onPick(p);
                setFocus({ ...p, zoom: 13 });
              }}
              choose={choose}
            />
          )}
          {modal === "contacts" && <Contacts />}
          {modal === "services" && (
            <Services
              {...{ items, show, status }}
              load={() => setLookup({ ...point })}
            />
          )}
          {modal === "requests" && (
            <Requests
              {...feed}
              show={show}
              reload={() => reload((v) => v + 1)}
            />
          )}
          {modal === "review" && (
            <Review
              {...{ point, type, description, lock }}
              complete={(data) => {
                setReceipt(data);
                setSelectedReport(data.id);
                setDescription("");
                setModal("success");
                reload((v) => v + 1);
              }}
            />
          )}
          {modal === "success" && (
            <Receipt receipt={receipt} view={() => setModal("requests")} />
          )}
        </Modal>
      )}
    </div>
  );
}
export default App;
