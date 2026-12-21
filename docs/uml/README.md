# UML diagrams

These diagrams describe the implemented Campus Atlas demo, not a planned production platform.

## 1. UML use case diagram

![Campus Atlas use case diagram](use-case-diagram.svg)

[PlantUML source](use-case-diagram.puml) · [SVG](use-case-diagram.svg)

The primary actor is a campus user (student, staff member or visitor). Ollama is a secondary external system actor only when configured. A dashed «include» relationship identifies required behavior; «extend» identifies optional behavior. Path closure simulation is request-local and does not grant administrative privileges.

| Use case | Implemented by |
|---|---|
| Explore map and search directory | `frontend/src/Map.tsx`, `frontend/src/main.tsx` |
| Plan route, switch endpoints and view details | `frontend/src/main.tsx`, `POST /api/routes` |
| Step-free routing and closure simulation | `backend/src/graph.rs` edge filtering |
| Choose alternate route | `Graph::routes` (Yen), UI route selector |
| Graph lab / algorithm selection | `Algorithm`, `Graph::shortest`, graph view |
| Natural-language route request | `POST /api/intent`, `backend/src/intent.rs` |

## 2. UML class diagram — routing domain

![Campus Atlas class diagram](class-diagram.svg)

[PlantUML source](class-diagram.puml) · [SVG](class-diagram.svg)

Rust is not class-based, so structs are shown as UML classifiers with attributes and methods; enums are represented as enumerations. Module-level functions are shown together in a stereotyped module, not as fictitious Rust classes. Multiplicities correspond to validated graph bounds and the three-route API limit. Path endpoints and route elements refer to IDs, not owned objects. TypeScript interfaces in `frontend/src/model.ts` mirror the serialized `Campus`, `Place`, `Path`, `Route` and `Intent` payloads; React components consume them through the HTTP API, not by inheritance.

The domain diagram simplifies long Rust parameter lists and return types to keep method signatures readable. In particular, the private shortest-path return is `Option<(Vec<usize>, Vec<usize>, u32, usize)>`; `PathResult` is diagram shorthand only. `Error` denotes the actual applicable Rust error type.

## 3. Supplementary UML class diagram — HTTP API and intent

![Campus Atlas API and intent class diagram](api-class-diagram.svg)

[PlantUML source](api-class-diagram.puml) · [SVG](api-class-diagram.svg)

This second class view shows the Axum server state, actual route/intent request and response structures, startup SQLite snapshot, and optional model parsing functions. It references the routing-domain classifiers from diagram 2 to avoid duplicating their members. Private Rust functions are marked with a minus sign; the public `interpret` function uses a plus sign.

## Rendering

With Java, Graphviz and PlantUML 1.2025.4 installed:

```sh
java -jar plantuml.jar -checkonly docs/uml/*.puml
java -jar plantuml.jar -tsvg docs/uml/*.puml
```

The SVGs are versioned alongside editable sources. Keep diagrams aligned with changes to the routing engine, API and frontend.
