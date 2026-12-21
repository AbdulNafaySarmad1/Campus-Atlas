# Graph Report - campus-atlas  (2026-12-21)

## Corpus Check
- 25 files · ~8,809 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 196 nodes · 285 edges · 14 communities (9 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.68)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- main.rs
- main.tsx
- package.json
- graph.rs
- README.md
- with
- browser_test.py
- intent.rs
- compilerOptions
- AGENTS.md
- campus-atlas
- scripts
- GRAPHIFY.md

## God Nodes (most connected - your core abstractions)
1. `ask()` - 9 edges
2. `App()` - 9 edges
3. `compilerOptions` - 9 edges
4. `route()` - 8 edges
5. `campus()` - 7 edges
6. `with` - 6 edges
7. `validate()` - 6 edges
8. `interpret()` - 6 edges
9. `app()` - 6 edges
10. `scripts` - 6 edges

## Surprising Connections (you probably didn't know these)
- `ask()` --calls--> `interpret()`  [EXTRACTED]
  backend/src/main.rs → backend/src/intent.rs
- `App()` --calls--> `CampusMap()`  [EXTRACTED]
  frontend/src/main.tsx → frontend/src/Map.tsx
- `App()` --calls--> `api()`  [EXTRACTED]
  frontend/src/main.tsx → frontend/src/model.ts
- `App()` --calls--> `distance()`  [EXTRACTED]
  frontend/src/main.tsx → frontend/src/model.ts
- `App()` --calls--> `minutes()`  [EXTRACTED]
  frontend/src/main.tsx → frontend/src/model.ts

## Import Cycles
- None detected.

## Communities (14 total, 5 thin omitted)

### Community 0 - "main.rs"
Cohesion: 0.09
Nodes (17): api(), ApiError, App, app(), Ask, ask(), campus(), closure_and_access() (+9 more)

### Community 1 - "main.tsx"
Cohesion: 0.12
Nodes (21): dependencies, lucide-react@^1.94.0, react@^19.3.1, react-dom@^19.3.1, App(), buildings, CampusMap(), trees (+13 more)

### Community 2 - "package.json"
Cohesion: 0.11
Nodes (23): author, description, devDependencies, prettier@^3.10.3, @types/react@^19.3.4, @types/react-dom@^19.3.0, typescript@^7.1.2, vite@^8.4.4 (+15 more)

### Community 3 - "graph.rs"
Cohesion: 0.15
Nodes (10): Algorithm, Astar, Dijkstra, Campus, distance(), Graph, Graph<'a>, Path (+2 more)

### Community 4 - "README.md"
Cohesion: 0.09
Nodes (15): HTTP API, Architecture, Data, Modules, Production next steps, Design rationale, DSA and viva, Security notes (+7 more)

### Community 5 - "with"
Cohesion: 0.15
Nodes (13): jobs, test, run, uses, with, working-directory, runs-on, steps (+5 more)

### Community 7 - "intent.rs"
Cohesion: 0.44
Nodes (7): extracts_and_validates(), Intent, interpret(), match_intent(), model_intent(), ModelIntent, validate()

### Community 8 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, jsx, lib, module, moduleResolution, noEmit, skipLibCheck, strict (+2 more)

### Community 12 - "scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, format, format:check, test

## Knowledge Gaps
- **3 isolated node(s):** `campus-atlas`, `Dijkstra`, `Astar`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 91 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `scripts` connect `scripts` to `package.json`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **What connects `campus-atlas`, `Dijkstra`, `Astar` to the rest of the system?**
  _3 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `main.rs` be split into smaller, more focused modules?**
  _Cohesion score 0.08974358974358974 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `main.tsx` to `package.json`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Should `main.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12183908045977011 - nodes in this community are weakly interconnected._
- **Why does `react` connect `main.tsx` to `package.json`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.10666666666666667 - nodes in this community are weakly interconnected._