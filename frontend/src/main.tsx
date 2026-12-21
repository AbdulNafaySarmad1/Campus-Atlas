import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDownUp,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Map,
  MapPin,
  Navigation,
  Route as RouteIcon,
  Search,
  SlidersHorizontal,
  Footprints,
  Accessibility,
  Network,
  Sparkles,
  X,
  AlertTriangle,
} from "lucide-react";
import {
  api,
  distance,
  minutes,
  routeLabel,
  type Campus,
  type Route,
  type Intent,
  type Algorithm,
} from "./model";
import { CampusMap } from "./Map";
import "./style.css";
function App() {
  const [campus, setCampus] = useState<Campus>();
  const [origin, setOrigin] = useState("gate");
  const [destination, setDestination] = useState("engineering");
  const [accessible, setAccessible] = useState(false);
  const [algorithm, setAlgorithm] = useState<Algorithm>("dijkstra");
  const [blocked, setBlocked] = useState<string[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selected, setSelected] = useState(0);
  const [pending, setPending] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState<"route" | "directory" | "graph">("route");
  const [query, setQuery] = useState("");
  const [assistant, setAssistant] = useState("");
  const [asking, setAsking] = useState(false);
  const [closuresOpen, setClosuresOpen] = useState(false);
  const [search, setSearch] = useState("");
  useEffect(() => {
    const c = new AbortController();
    api<Campus>("campus", undefined, c.signal)
      .then(setCampus)
      .catch((e) => {
        if (e.name !== "AbortError") {
          setError(e.message);
          setPending(false);
        }
      });
    return () => c.abort();
  }, []);
  useEffect(() => {
    if (!campus) return;
    const c = new AbortController();
    setPending(true);
    setError("");
    setRoutes([]);
    setSelected(0);
    api<{ routes: Route[] }>(
      "routes",
      { from: origin, to: destination, accessible, algorithm, blocked },
      c.signal,
    )
      .then((r) => {
        setRoutes(r.routes);
        setSelected(0);
      })
      .catch((e) => {
        if (e.name !== "AbortError") setError(e.message);
      })
      .finally(() => {
        if (!c.signal.aborted) setPending(false);
      });
    return () => c.abort();
  }, [campus, origin, destination, accessible, algorithm, blocked]);
  const locations =
    campus?.places.filter((p) => p.category !== "junction") ?? [];
  const current = routes[selected];
  const place = (id: string) =>
    campus?.places.find((p) => p.id === id)?.name ?? id;
  async function ask() {
    if (!query.trim()) return;
    setAsking(true);
    setAssistant("");
    try {
      const r = await api<Intent>("intent", { query });
      if (r.from) setOrigin(r.from);
      if (r.to) setDestination(r.to);
      if (r.accessible) setAccessible(true);
      setAssistant(
        r.message +
          " (" +
          (r.source === "local_model" ? "local AI model" : "location matcher") +
          ")",
      );
      setView("route");
    } catch (e) {
      setAssistant(
        e instanceof Error ? e.message : "Could not interpret request",
      );
    } finally {
      setAsking(false);
    }
  }
  function toggleClosure(id: string) {
    setBlocked((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id],
    );
  }
  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <div className="brand-mark">
            <Compass size={27} strokeWidth={1.5} />
          </div>
          <strong>
            campus<span>atlas</span>
            <small>WAYFINDING</small>
          </strong>
        </div>
        <nav aria-label="Main navigation">
          <button
            className={view === "route" ? "active" : ""}
            onClick={() => setView("route")}
          >
            <Navigation size={16} /> Directions
          </button>
          <button
            className={view === "directory" ? "active" : ""}
            onClick={() => setView("directory")}
          >
            <MapPin size={16} /> Directory
          </button>
          <button
            className={view === "graph" ? "active" : ""}
            onClick={() => setView("graph")}
          >
            <Network size={16} /> Graph lab
          </button>
        </nav>
        <div className="header-right">
          <span className="demo-dot" />
          Demo campus
        </div>
      </header>
      <main className="layout">
        <aside className="sidebar">
          {view === "directory" ? (
            <>
              <div className="eyebrow">EXPLORE CAMPUS</div>
              <h1>Find a place.</h1>
              <label className="search">
                <Search size={17} />
                <input
                  placeholder="Search buildings"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
              <div className="directory">
                {locations
                  .filter((p) =>
                    p.name.toLowerCase().includes(search.toLowerCase()),
                  )
                  .map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setDestination(p.id);
                        setView("route");
                      }}
                    >
                      <MapPin size={18} />
                      <span>
                        {p.name}
                        <small>{p.category}</small>
                      </span>
                      <ChevronRight size={17} />
                    </button>
                  ))}
              </div>
            </>
          ) : (
            <>
              <div className="eyebrow">
                {view === "graph"
                  ? "ALGORITHM WORKBENCH"
                  : "WALKING DIRECTIONS"}
              </div>
              <h1>
                {view === "graph" ? "Trace the graph." : "Find your way."}
              </h1>
              <div className="route-form">
                <div className="route-fields">
                  <label>
                    <span className="point a">A</span>
                    <span>
                      Starting point
                      <select
                        aria-label="Starting point"
                        value={origin}
                        onChange={(e) => setOrigin(e.target.value)}
                      >
                        {locations.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </span>
                  </label>
                  <div className="field-divider" />
                  <label>
                    <span className="point b">B</span>
                    <span>
                      Destination
                      <select
                        aria-label="Destination"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                      >
                        {locations.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </span>
                  </label>
                </div>
                <button
                  className="swap"
                  aria-label="Swap origin and destination"
                  onClick={() => {
                    setOrigin(destination);
                    setDestination(origin);
                  }}
                >
                  <ArrowDownUp size={19} />
                </button>
              </div>
              <div className="modes">
                <button
                  aria-pressed={!accessible}
                  className={!accessible ? "chosen" : ""}
                  onClick={() => setAccessible(false)}
                >
                  <Footprints size={17} /> Walking
                </button>
                <button
                  aria-pressed={accessible}
                  className={accessible ? "chosen" : ""}
                  onClick={() => setAccessible(true)}
                >
                  <Accessibility size={18} /> Step-free
                </button>
              </div>
              <div className="section-head">
                <h2>Routes</h2>
                <span>
                  {pending ? "Calculating…" : routes.length + " available"}
                </span>
              </div>
              <div aria-live="polite">
                {error ? (
                  <div className="notice">
                    <AlertTriangle size={18} />
                    {error}
                  </div>
                ) : !pending && !routes.length ? (
                  <div className="notice">
                    No usable route. Try reopening a pathway or changing your
                    endpoints.
                  </div>
                ) : (
                  routes.map((r, i) => (
                    <button
                      className={
                        "route-choice " + (selected === i ? "selected" : "")
                      }
                      key={r.edges.join(",") || "same"}
                      onClick={() => setSelected(i)}
                    >
                      <div className="route-icon">
                        <RouteIcon size={20} />
                      </div>
                      <div className="route-copy">
                        <strong>
                          {i === 0 ? "Shortest route" : "Alternative " + i}
                        </strong>
                        <small>
                          {distance(r.meters)} · {r.nodes.length - 1} pathway
                          {r.nodes.length === 2 ? "" : "s"}
                        </small>
                      </div>
                      <div className="route-time">
                        <strong>{minutes(r.seconds)}</strong>
                        {selected === i ? (
                          <Check size={14} />
                        ) : (
                          <ChevronRight size={15} />
                        )}
                      </div>
                    </button>
                  ))
                )}
              </div>
              {current && (
                <div className="directions">
                  <h2>Route details</h2>
                  <div className="route-summary">
                    <span>
                      <Clock size={15} />
                      {minutes(current.seconds)}
                    </span>
                    <span>
                      <Navigation size={15} />
                      {distance(current.meters)}
                    </span>
                  </div>
                  <ol>
                    {current.nodes.map((id, i) => (
                      <li key={id}>
                        <span
                          className={
                            i === 0 || i === current.nodes.length - 1
                              ? "major"
                              : ""
                          }
                        />
                        {place(id)}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              <div className="settings">
                <button
                  className="settings-toggle"
                  onClick={() => setClosuresOpen((v) => !v)}
                  aria-expanded={closuresOpen}
                >
                  <SlidersHorizontal size={17} />
                  <span>
                    Path closures{" "}
                    {blocked.length > 0 && "(" + blocked.length + ")"}
                  </span>
                  <ChevronDown size={16} />
                </button>
                {closuresOpen && (
                  <div className="closure-list">
                    <p>Simulate closures for your route only.</p>
                    {campus?.paths.map((p) => (
                      <label key={p.id}>
                        <input
                          type="checkbox"
                          checked={blocked.includes(p.id)}
                          onChange={() => toggleClosure(p.id)}
                        />
                        {place(p.from)} ↔ {place(p.to)}
                      </label>
                    ))}
                    <button
                      className="text-button"
                      onClick={() => setBlocked([])}
                    >
                      Reopen all paths
                    </button>
                  </div>
                )}
              </div>
              {view === "graph" && (
                <div className="graph-info">
                  <label>
                    Algorithm
                    <select
                      aria-label="Routing algorithm"
                      value={algorithm}
                      onChange={(e) =>
                        setAlgorithm(e.target.value as Algorithm)
                      }
                    >
                      <option value="dijkstra">Dijkstra</option>
                      <option value="astar">A*</option>
                    </select>
                  </label>
                  <p>
                    Vertices: {campus?.places.length} · Edges:{" "}
                    {campus?.paths.length}
                  </p>
                  <p>
                    Search visits (selected result): {current?.visited ?? "—"}
                  </p>
                  {current && <small>{routeLabel(current, campus!)}</small>}
                </div>
              )}
            </>
          )}
          <div className="sidebar-foot">
            <Map size={15} /> Campus Atlas <span>Demo edition</span>
          </div>
        </aside>
        <div className="workspace">
          {campus ? (
            <CampusMap
              campus={campus}
              route={current}
              alternatives={routes}
              blocked={blocked}
              origin={origin}
              destination={destination}
              graph={view === "graph"}
              onSelect={(id) => {
                if (locations.some((p) => p.id === id)) {
                  setDestination(id);
                  setView("route");
                }
              }}
            />
          ) : (
            <div className="map-loading">{error || "Loading campus map…"}</div>
          )}
          <div className="assistant-panel">
            <div className="assistant-icon">
              <Sparkles size={23} />
            </div>
            <div className="assistant-copy">
              <strong>Route assistant</strong>
              <small>Local model support · validated campus locations</small>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void ask();
              }}
            >
              <input
                aria-label="Ask for a route"
                value={query}
                maxLength={500}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Main entrance to library, step-free"
              />
              <button
                type="submit"
                aria-label="Find route from request"
                disabled={asking || !query.trim()}
              >
                <ArrowRight size={20} />
              </button>
            </form>
            {assistant && (
              <div className="assistant-result" role="status">
                {assistant}
                <button
                  aria-label="Dismiss assistant response"
                  onClick={() => setAssistant("")}
                >
                  <X size={15} />
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
      <footer>
        <span>
          <BookOpen size={14} /> Illustrative campus, not real-world navigation
        </span>
        <span>Native Rust routing · SQLite · No WebAssembly</span>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
