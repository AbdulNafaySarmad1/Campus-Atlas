import { useState } from "react";
import { Compass, Minus, Plus, LocateFixed, Layers } from "lucide-react";
import type { Campus, Route } from "./model";
const buildings: Record<string, [number, number, number, number]> = {
  library: [225, 79, 110, 69],
  engineering: [550, 65, 140, 75],
  science: [716, 280, 115, 110],
  student: [395, 466, 120, 64],
  cafe: [174, 326, 88, 76],
  admin: [62, 184, 110, 60],
  sports: [740, 545, 115, 51],
};
const trees = [
  [84, 86],
  [104, 106],
  [128, 85],
  [187, 105],
  [190, 205],
  [208, 231],
  [359, 111],
  [390, 136],
  [435, 98],
  [479, 109],
  [515, 119],
  [748, 90],
  [791, 106],
  [829, 134],
  [867, 180],
  [835, 226],
  [95, 331],
  [115, 355],
  [130, 389],
  [356, 301],
  [382, 317],
  [393, 383],
  [540, 305],
  [572, 324],
  [590, 377],
  [633, 412],
  [850, 424],
  [867, 468],
  [660, 544],
  [690, 571],
  [580, 566],
  [350, 556],
  [326, 579],
  [84, 550],
  [125, 570],
];
export function CampusMap({
  campus,
  route,
  alternatives,
  blocked,
  origin,
  destination,
  onSelect,
  graph,
}: {
  campus: Campus;
  route?: Route;
  alternatives: Route[];
  blocked: string[];
  origin: string;
  destination: string;
  onSelect: (id: string) => void;
  graph: boolean;
}) {
  const [zoom, setZoom] = useState(1);
  const [showLabels, setShowLabels] = useState(true);
  const byId = new Map(campus.places.map((p) => [p.id, p]));
  const points = (r: Route) =>
    r.nodes
      .map((id) => {
        const p = byId.get(id);
        return p ? p.x + "," + p.y : "";
      })
      .join(" ");
  return (
    <section className="map" aria-label="Interactive campus map">
      <div className="map-heading">
        <div className="map-name">{campus.name.split(" · ")[0]}</div>
        <div className="map-subtitle">
          Fictional campus · illustrative distances
        </div>
      </div>
      <svg
        className="map-drawing"
        viewBox={`${450 - 450 / zoom} ${330 - 330 / zoom} ${900 / zoom} ${660 / zoom}`}
        role="img"
        aria-label="Campus buildings, walkways and selected route"
      >
        <defs>
          <pattern
            id="grid"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M24 0H0V24"
              fill="none"
              stroke="#dedfd3"
              strokeWidth=".7"
            />
          </pattern>
          <pattern
            id="grass"
            width="9"
            height="9"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="3" cy="3" r=".65" fill="#b7c9ad" />
          </pattern>
          <pattern id="roof" width="7" height="7" patternUnits="userSpaceOnUse">
            <path d="M0 7L7 0" stroke="#ccbda4" strokeWidth=".7" />
          </pattern>
        </defs>
        <rect width="900" height="660" fill="#f1f0e6" />
        <rect width="900" height="660" fill="url(#grid)" />
        <path
          d="M48 57 H852 Q875 57 875 83 V605 H47Z"
          fill="#e4ead9"
          stroke="#afbda4"
          strokeDasharray="5 5"
          strokeWidth="1.5"
        />
        <path
          d="M55 145H209V170H55ZM350 145H530V232H350ZM740 160H853V255H740ZM317 290H425V379H317ZM510 283H590V402H510ZM57 305H151V446H57ZM520 501H675V598H520ZM183 525H368V600H183Z"
          fill="url(#grass)"
          stroke="#cbd6bc"
        />
        <rect x="344" y="147" width="179" height="76" rx="6" fill="#cbd8b9" />
        <path d="M355 185H510 M435 153V217" stroke="#e8e7d8" strokeWidth="7" />
        <text
          x="435"
          y="182"
          textAnchor="middle"
          fontSize="10"
          fill="#667a62"
          letterSpacing="2"
        >
          NORTH QUAD
        </text>
        <rect
          x="520"
          y="506"
          width="137"
          height="83"
          rx="8"
          fill="#b9d0b4"
          stroke="#9fb59b"
        />
        <rect
          x="530"
          y="517"
          width="117"
          height="61"
          rx="4"
          fill="none"
          stroke="#f7f7e7"
          strokeWidth="2"
        />
        <path d="M589 517V578" stroke="#f7f7e7" strokeWidth="2" />
        <circle
          cx="589"
          cy="547"
          r="12"
          fill="none"
          stroke="#f7f7e7"
          strokeWidth="2"
        />
        {trees.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x + 2} cy={y + 3} r="10" fill="#b7c8a2" opacity=".6" />
            <circle
              cx={x}
              cy={y}
              r="9"
              fill={i % 3 === 0 ? "#9fb38e" : "#b7c9a4"}
              stroke="#97ac89"
              strokeWidth=".6"
            />
            <circle cx={x - 2} cy={y - 2} r="4" fill="#c8d5b6" />
          </g>
        ))}
        {campus.paths.map((p) => {
          const a = byId.get(p.from)!,
            b = byId.get(p.to)!;
          return (
            <g key={p.id}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="#c6c7b8"
                strokeWidth="17"
                strokeLinecap="round"
              />
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="#fcfaf2"
                strokeWidth="13"
                strokeLinecap="round"
              />
              {graph && (
                <text
                  x={(a.x + b.x) / 2}
                  y={(a.y + b.y) / 2 - 7}
                  fill="#68746a"
                  fontSize="10"
                  textAnchor="middle"
                >
                  {p.meters}m
                </text>
              )}
            </g>
          );
        })}
        {campus.places
          .filter((p) => buildings[p.id])
          .map((p) => {
            const [x, y, w, h] = buildings[p.id];
            return (
              <g key={p.id} className="building" onClick={() => onSelect(p.id)}>
                <rect
                  x={x + 5}
                  y={y + 6}
                  width={w}
                  height={h}
                  rx="2"
                  fill="#bac2ad"
                  opacity=".6"
                />
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  rx="2"
                  fill="#dcd1b8"
                  stroke="#afa68f"
                  strokeWidth="1.3"
                />
                <path
                  d={`M${x + 5} ${y + 5}h${w - 10}v${h - 10}h-${w - 10}Z`}
                  fill="url(#roof)"
                  stroke="#c2b699"
                />
                <rect
                  x={x + w * 0.35}
                  y={y + h - 7}
                  width={w * 0.3}
                  height="7"
                  fill="#a69d87"
                />
                <text
                  x={x + w / 2}
                  y={y + h / 2 + 3}
                  fontSize="12"
                  fontWeight="600"
                  fill="#494c41"
                  textAnchor="middle"
                >
                  {p.name
                    .replace("Central ", "")
                    .replace("The Commons ", "")
                    .replace(" Hall", "")
                    .replace(" Centre", "")}
                </text>
              </g>
            );
          })}
        {alternatives
          .filter((r) => r !== route)
          .map((r, i) => (
            <polyline
              key={i}
              points={points(r)}
              fill="none"
              stroke="#6a8e9d"
              strokeWidth="5"
              strokeDasharray="7 6"
              opacity=".65"
              strokeLinejoin="round"
            />
          ))}
        {route && (
          <>
            <polyline
              points={points(route)}
              fill="none"
              stroke="#fffdf5"
              strokeWidth="13"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={points(route)}
              fill="none"
              stroke="#087b6a"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
        {campus.paths
          .filter((p) => p.blocked || blocked.includes(p.id))
          .map((p) => {
            const a = byId.get(p.from)!,
              b = byId.get(p.to)!;
            return (
              <g key={p.id}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#ad4936"
                  strokeWidth="6"
                  strokeDasharray="5 5"
                />
                <circle
                  cx={(a.x + b.x) / 2}
                  cy={(a.y + b.y) / 2}
                  r="10"
                  fill="#ad4936"
                />
                <text
                  x={(a.x + b.x) / 2}
                  y={(a.y + b.y) / 2 + 4}
                  textAnchor="middle"
                  fill="white"
                  fontSize="13"
                >
                  ×
                </text>
              </g>
            );
          })}
        {campus.places.map((p) => {
          const selected = p.id === origin || p.id === destination;
          const visible = selected || p.category !== "junction" || graph;
          if (!visible) return null;
          return (
            <g
              key={p.id}
              tabIndex={p.category === "junction" ? -1 : 0}
              role={p.category === "junction" ? undefined : "button"}
              aria-label={"Select " + p.name}
              onClick={() => onSelect(p.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(p.id);
                }
              }}
              className="map-marker"
            >
              <circle
                cx={p.x}
                cy={p.y}
                r={selected ? 14 : 5}
                fill={
                  selected
                    ? p.id === origin
                      ? "#163b38"
                      : "#087b6a"
                    : "#fffdf5"
                }
                stroke={selected ? "#fffdf5" : "#60796a"}
                strokeWidth={selected ? 3 : 2}
              />
              {selected && (
                <text
                  x={p.x}
                  y={p.y + 4}
                  textAnchor="middle"
                  fill="white"
                  fontSize="11"
                  fontWeight="700"
                >
                  {p.id === origin ? "A" : "B"}
                </text>
              )}
              {showLabels && (p.id === "gate" || selected || graph) && (
                <text
                  x={p.x + 19}
                  y={p.y + 4}
                  fontSize="11"
                  fontWeight="600"
                  fill="#213c36"
                  paintOrder="stroke"
                  stroke="#f1f0e6"
                  strokeWidth="4"
                >
                  {p.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="compass">
        <Compass size={30} strokeWidth={1.3} />
        <span>N</span>
      </div>
      <div className="map-controls">
        <button
          aria-label="Toggle map labels"
          title="Toggle labels"
          onClick={() => setShowLabels((v) => !v)}
        >
          <Layers size={19} />
        </button>
        <button
          aria-label="Zoom in"
          onClick={() => setZoom((z) => Math.min(2.4, z + 0.2))}
        >
          <Plus size={20} />
        </button>
        <button
          aria-label="Zoom out"
          onClick={() => setZoom((z) => Math.max(1, z - 0.2))}
        >
          <Minus size={20} />
        </button>
        <button aria-label="Reset map view" onClick={() => setZoom(1)}>
          <LocateFixed size={19} />
        </button>
      </div>
      <div className="map-legend">
        <span>
          <i className="line primary-line" /> Selected route
        </span>
        <span>
          <i className="line alternative-line" /> Alternative
        </span>
        <span>
          <i className="line closure-line" /> Closed path
        </span>
      </div>
    </section>
  );
}
