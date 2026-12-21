# HTTP API

Same-origin JSON. Default listen address 127.0.0.1:8787. Request body limit 16 KiB.

| Method | Path | Purpose |
|---|---|---|
| GET | /api/health | Service liveness |
| GET | /api/campus | Current read-only campus snapshot |
| POST | /api/routes | Up to three loopless alternatives |
| POST | /api/intent | Resolve natural-language request into known endpoint IDs |

Example:

```sh
curl -H 'Content-Type: application/json' -d '{"from":"gate","to":"library","algorithm":"astar","accessible":true,"blocked":[]}' http://127.0.0.1:8787/api/routes
```

Response: routes array, each with nodes (ordered IDs), edges (ordered IDs), meters, seconds, visited (search pops for the selected shortest/spur search, not aggregate Yen work). Unreachable returns HTTP 200 with empty array. Unknown origin, destination or closure returns HTTP 400. Invalid JSON/type returns framework 4xx. Algorithm accepts dijkstra or astar. Accessibility and blocked default false and empty.

Intent body: {"query":"main gate to library, step-free"}. Returns from, to (nullable strings), accessible, message, source ("local_matcher" or "local_model"). A query is limited to 500 UTF-8 bytes. The assistant cannot mutate the database.

Estimated seconds assume 1.3 m/s walking, 0.9 m/s step-free mode, not personalized or surveyed.
