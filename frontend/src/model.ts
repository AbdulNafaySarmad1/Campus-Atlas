export interface Place {
  id: string;
  name: string;
  category: string;
  x: number;
  y: number;
}
export interface Path {
  id: string;
  from: string;
  to: string;
  meters: number;
  accessible: boolean;
  blocked: boolean;
}
export interface Campus {
  name: string;
  places: Place[];
  paths: Path[];
}
export interface Route {
  nodes: string[];
  edges: string[];
  meters: number;
  seconds: number;
  visited: number;
}
export interface Intent {
  from: string | null;
  to: string | null;
  accessible: boolean;
  message: string;
  source: string;
}
export type Algorithm = "dijkstra" | "astar";
export function minutes(seconds: number) {
  return seconds === 0 ? "0 min" : Math.ceil(seconds / 60) + " min";
}
export function distance(meters: number) {
  return meters >= 1000 ? (meters / 1000).toFixed(2) + " km" : meters + " m";
}
export function routeLabel(route: Route, campus: Campus) {
  return route.nodes
    .map((id) => campus.places.find((p) => p.id === id)?.name ?? id)
    .join(" → ");
}
export async function api<T>(
  path: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const r = await fetch("/api/" + path, {
    method: body === undefined ? "GET" : "POST",
    headers:
      body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });
  if (!r.ok) {
    let msg = "Request failed (" + r.status + ")";
    try {
      const j = await r.json();
      msg = j.error ?? msg;
    } catch {}
    throw new Error(msg);
  }
  return r.json() as Promise<T>;
}
