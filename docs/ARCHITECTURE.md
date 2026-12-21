# Architecture

A single-process Axum service runs the native Rust graph engine. React TypeScript renders the map and sends validated JSON requests. SQLite is deliberately used as a transactional document store for a small versioned campus snapshot; the engine never queries SQLite during path expansion. The snapshot is loaded at startup, and adjacency is constructed per route request. The application has no external map requests.

```mermaid
flowchart LR
  UI[React interface] --> API[Axum HTTP]
  API --> G[Rust graph]
  DB[(SQLite snapshot)] --> API
  G --> D[Dijkstra and A*]
  G --> Y[Yen alternative paths]
  API --> I[Intent interpreter]
  I --> M[Optional loopback Ollama]
```

## Modules

- backend/src/graph.rs: validation, indexing, priority queue searches, alternative candidates and route serialization.
- backend/src/main.rs: API transport, persistence, static site service, security headers.
- backend/src/intent.rs: deterministic matcher, bounded optional model invocation and ID validation.
- backend/src/campus.json: replaceable fictional snapshot.
- frontend/src/main.tsx: application state, route form, directory, assistant, closure controls.
- frontend/src/Map.tsx: schematic plan, route geometry, labels, zoom.
- frontend/src/model.ts: API client and formatting.
- scripts/browser_test.py: real service + browser smoke test.

## Data

Place: id, name, category, x/y diagram coordinates. Category junction is hidden in directory.
Path: id, from/to, meters (positive integer), accessible, blocked. Paths are undirected. Parallel paths are allowed.
Campus: name, places, paths. Current supported bounds: 2,000 vertices, 10,000 edges, edge length <= 1,000,000 m. All data must be surveyed and access tags verified before deployment.

SQLite stores JSON in the `campus` table with id=1. The seed is inserted only if absent. To replace, validate the edited JSON offline then use a transaction to update data and restart. There is no network write endpoint; avoid editing while serving.

Environment: ATLAS_DB (default atlas.sqlite), ATLAS_DIST (../frontend/dist), ATLAS_BIND (127.0.0.1:8787), ATLAS_OLLAMA_MODEL (optional). Defaults assume working directory backend.

## Production next steps

Campus-specific surveyed base plan, graph cache, normalized multi-campus dataset and migrations, signed data import, authenticated role-based admin editor, revisioned shared closures, HTTPS reverse proxy, request rate limits, observability, real accessibility survey and user testing. Do not expose this demo unmodified as a public production service.
