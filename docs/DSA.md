# DSA and viva

Vertices are buildings or walk junctions. Edges = pedestrian pathways, weights = length in meters. Adjacency list uses indexed vertices and (neighbor, edge-index) pairs; both directions inserted. HashMap maps IDs to indices.

Dijkstra stores best-known distance, predecessor pairs and a binary min-priority queue using Reverse. Lazy stale heap entries are skipped. With positive weights, popping the destination yields its optimal distance. Complexity O((V+E) log E) time for the lazy implementation, O(V+E) space including graph/heap; on simple graphs log E = O(log V).

A* uses f = g + h. The heuristic is Euclidean diagram distance multiplied by the minimum ratio of edge weight to coordinate distance across edges, rounded down. By triangle inequality it is admissible and consistent for this model. Closures only remove paths, preserving the lower bound. A* can explore fewer nodes but is not guaranteed to be faster on every query.

Yen enumerates up to K=3 loopless routes. For each accepted route, consider deviations at each spur vertex, exclude previous root vertices and matching accepted next edges, and calculate the spur shortest path. Candidate heap persists across iterations; edge sequences deduplicate results. Worst-case O(K V (V+E) log E), plus path copying; bounded K is intentional.

Blocked pathways and step-free restrictions are filtered at expansion time, not deleted. Origin=destination returns a zero-length route. Unreachable gives empty results, never a fabricated route. Floyd–Warshall serves as an independent test oracle, not a production routing service.

Viva talking points:
- Why an adjacency list rather than an adjacency matrix? Sparse pedestrian graph; O(V+E) storage.
- Why not BFS for shortest weighted routes? BFS measures edge count, not distance. A positive-weight algorithm is necessary.
- Why not an external mapping API? It would conceal the assignment's routing logic.
- Why native Rust? Memory-safety guarantees in safe code and reproducible tooling. No claim of inherent performance superiority.
- Why SQLite? Embedded persistent snapshot and simple local setup. No SQL calls in graph traversal.
