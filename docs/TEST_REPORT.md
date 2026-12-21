# Validation report

Local execution on 2026-12-21.

| Check | Result |
|---|---|
| Rust compilation | PASS |
| cargo fmt / Clippy (-D warnings) | PASS |
| Rust tests | PASS, 6 |
| Dijkstra and A* agreement | All 196 ordered pairs on 14-vertex fixture |
| Independent Floyd–Warshall oracle | All 196 ordered pairs on fixture |
| Yen vs exhaustive loopless enumeration | All 196 ordered pairs, up to 3 routes |
| Closures and accessible routes | PASS; disconnected and rerouted cases |
| Axum API success and invalid input | PASS |
| Intent parsing and rejection of invented model IDs | PASS |
| TypeScript compiler and Vite production build | PASS |
| Vitest | PASS, 4 |
| Chromium smoke test | PASS |
| Desktop/mobile viewport | 1440×950, 390×844; no horizontal overflow on mobile |
| Browser flows | Routes, alternatives, endpoint changes, simulated closures, reopen, A*, directory, assistant fallback, zoom/reset, no uncaught page errors |

The Chromium supplied by this environment was incomplete and the standard Playwright browser download was unavailable. A Chromium binary from the npm-distributed @sparticuz/chromium package was used for the local smoke test. The project does not depend on that package. CI uses standard Playwright Chromium.

No live Ollama model was available; validated parser and fallback tested, model integration not tested with inference. No production load, penetration, geospatial accuracy, WCAG certification or real campus deployment tests were performed. CI is supplied but hosted CI has not run yet.

Screenshots from the browser smoke test are in docs/previews.
