# Campus Atlas

A university wayfinding demo built for demonstrating weighted graphs, shortest paths and alternative paths. **Cedar Campus is fictional.** Distances and accessibility tags are illustrative, not verified navigation information.

## Run locally

Prerequisites: recent stable Rust (edition 2024), Node.js 24+, npm. From the repository root:

```sh
cd frontend
npm ci
npm run build
cd ../backend
cargo run --locked
```

Open http://127.0.0.1:8787. The server creates `backend/atlas.sqlite` on first startup. It serves the frontend and JSON API on a single origin. No WebAssembly, remote basemap, database server, or API key is needed.

For development: run `cargo run` inside backend and `npm run dev` inside frontend. Vite proxies API requests. For configuration see [architecture](docs/ARCHITECTURE.md).

## Features

- Native Rust adjacency-list graph, Dijkstra, A* and three loopless alternatives using Yen.
- Weighted, undirected edges, simulated path closures, disconnected-route handling, step-free filtering.
- Campus plan, directory, route details, route swapping, alternatives, zoom and graph lab with search visits.
- SQLite persisted campus data; nonmutating per-request closure simulation.
- Local intent matching and optional Ollama-powered endpoint extraction. The model does not compute routes.
- Graphify static knowledge graph, engineering docs, CI, unit and browser smoke tests.

## Optional AI

Run Ollama locally with a chosen installed model that supports structured JSON output. Set `ATLAS_OLLAMA_MODEL` to that model's name before starting backend. The server calls only loopback port 11434, validates returned building IDs, defaults to deterministic matching if unavailable, and never gives the model write access. No external model is called by default. No live model included in test fixture.

## Test

```sh
cd backend && cargo test --locked && cargo build --locked
cd ../frontend && npm ci && npm test && npm run build
cd ..
python -m pip install playwright
python -m playwright install chromium
python scripts/browser_test.py
```

Use `CHROMIUM_PATH` to override the browser executable. The smoke test starts an isolated temporary database and server.

Documentation: [architecture](docs/ARCHITECTURE.md) · [API](docs/API.md) · [security](docs/SECURITY.md) · [DSA and viva](docs/DSA.md) · [design](docs/DESIGN.md) · [test report](docs/TEST_REPORT.md) · [UML diagrams](docs/uml/README.md).

## Scope

This is a functional demo with a general routing core, not a real campus deployment. The illustrated base plan is Cedar-specific; a different campus requires surveyed graph data and its own plan geometry. No admin authentication or shared mutation API, indoor positioning, GPS, live closures, or geospatial accuracy claims are included.
