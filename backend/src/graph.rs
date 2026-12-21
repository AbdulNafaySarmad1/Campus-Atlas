use serde::{Deserialize, Serialize};
use std::{
    cmp::Reverse,
    collections::{BinaryHeap, HashMap, HashSet},
};
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Place {
    pub id: String,
    pub name: String,
    pub category: String,
    pub x: i32,
    pub y: i32,
}
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Path {
    pub id: String,
    pub from: String,
    pub to: String,
    pub meters: u32,
    pub accessible: bool,
    pub blocked: bool,
}
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct Campus {
    pub name: String,
    pub places: Vec<Place>,
    pub paths: Vec<Path>,
}
#[derive(Clone, Debug, Serialize, PartialEq, Eq)]
pub struct Route {
    pub nodes: Vec<String>,
    pub edges: Vec<String>,
    pub meters: u32,
    pub seconds: u32,
    pub visited: usize,
}
#[derive(Clone, Copy, Debug, Deserialize, Default)]
#[serde(rename_all = "snake_case")]
pub enum Algorithm {
    #[default]
    Dijkstra,
    Astar,
}
pub struct Graph<'a> {
    campus: &'a Campus,
    ids: HashMap<&'a str, usize>,
    adj: Vec<Vec<(usize, usize)>>,
    scale: f64,
}
impl<'a> Graph<'a> {
    pub fn new(campus: &'a Campus) -> Result<Self, &'static str> {
        if campus.places.is_empty() || campus.places.len() > 2000 || campus.paths.len() > 10000 {
            return Err("campus size outside supported bounds");
        }
        let ids: HashMap<_, _> = campus
            .places
            .iter()
            .enumerate()
            .map(|(i, p)| (p.id.as_str(), i))
            .collect();
        if ids.len() != campus.places.len() {
            return Err("duplicate vertex");
        }
        let mut adj = vec![vec![]; ids.len()];
        let mut edge_ids = HashSet::new();
        let mut scale = f64::INFINITY;
        for (i, p) in campus.paths.iter().enumerate() {
            let (&a, &b) = (
                ids.get(p.from.as_str()).ok_or("unknown endpoint")?,
                ids.get(p.to.as_str()).ok_or("unknown endpoint")?,
            );
            if a == b || p.meters == 0 || p.meters > 1000000 || !edge_ids.insert(&p.id) {
                return Err("invalid edge");
            }
            adj[a].push((b, i));
            adj[b].push((a, i));
            let d = distance(&campus.places[a], &campus.places[b]);
            if d > 0.0 {
                scale = scale.min(p.meters as f64 / d);
            }
        }
        Ok(Self {
            campus,
            ids,
            adj,
            scale: if scale.is_finite() { scale } else { 0.0 },
        })
    }
    // Explicit independent constraints keep Yen spur search auditable.
    #[allow(clippy::too_many_arguments)]
    fn shortest(
        &self,
        start: usize,
        end: usize,
        accessible: bool,
        algorithm: Algorithm,
        banned_edges: &HashSet<usize>,
        banned_nodes: &HashSet<usize>,
        closures: &HashSet<String>,
    ) -> Option<(Vec<usize>, Vec<usize>, u32, usize)> {
        if banned_nodes.contains(&start) || banned_nodes.contains(&end) {
            return None;
        }
        let n = self.adj.len();
        let mut dist = vec![u32::MAX; n];
        let mut prev = vec![None; n];
        let mut heap = BinaryHeap::new();
        let mut visited = 0;
        let h = |i| match algorithm {
            Algorithm::Dijkstra => 0,
            Algorithm::Astar => (distance(&self.campus.places[i], &self.campus.places[end])
                * self.scale)
                .floor() as u32,
        };
        dist[start] = 0;
        heap.push(Reverse((h(start), 0, start)));
        while let Some(Reverse((_, cost, u))) = heap.pop() {
            if cost != dist[u] {
                continue;
            }
            visited += 1;
            if u == end {
                break;
            }
            for &(v, e) in &self.adj[u] {
                let p = &self.campus.paths[e];
                if p.blocked
                    || closures.contains(&p.id)
                    || banned_edges.contains(&e)
                    || banned_nodes.contains(&v)
                    || (accessible && !p.accessible)
                {
                    continue;
                }
                let Some(next) = cost.checked_add(p.meters) else {
                    continue;
                };
                if next < dist[v] {
                    dist[v] = next;
                    prev[v] = Some((u, e));
                    heap.push(Reverse((next.saturating_add(h(v)), next, v)));
                }
            }
        }
        if dist[end] == u32::MAX {
            return None;
        }
        let (mut nodes, mut edges, mut at) = (vec![end], vec![], end);
        while at != start {
            let (u, e) = prev[at]?;
            nodes.push(u);
            edges.push(e);
            at = u;
        }
        nodes.reverse();
        edges.reverse();
        Some((nodes, edges, dist[end], visited))
    }
    pub fn routes(
        &self,
        from: &str,
        to: &str,
        accessible: bool,
        algorithm: Algorithm,
        k: usize,
        closures: &HashSet<String>,
    ) -> Result<Vec<Route>, &'static str> {
        let start = *self.ids.get(from).ok_or("unknown origin")?;
        let end = *self.ids.get(to).ok_or("unknown destination")?;
        let Some(first) = self.shortest(
            start,
            end,
            accessible,
            algorithm,
            &HashSet::new(),
            &HashSet::new(),
            closures,
        ) else {
            return Ok(vec![]);
        };
        // Yen's loopless k-shortest paths. Candidates remain available between iterations.
        let mut accepted = vec![first];
        let mut candidates = BinaryHeap::new();
        let mut seen = HashSet::new();
        seen.insert(accepted[0].1.clone());
        for _ in 1..k.clamp(1, 3) {
            let last = accepted.last().unwrap().clone();
            for i in 0..last.1.len() {
                let root_nodes = &last.0[..=i];
                let root_edges = &last.1[..i];
                let banned_nodes = root_nodes[..i].iter().copied().collect();
                let banned_edges = accepted
                    .iter()
                    .filter(|p| {
                        p.1.len() > i && p.0.starts_with(root_nodes) && p.1.starts_with(root_edges)
                    })
                    .map(|p| p.1[i])
                    .collect();
                if let Some((spur_nodes, spur_edges, cost, visited)) = self.shortest(
                    last.0[i],
                    end,
                    accessible,
                    algorithm,
                    &banned_edges,
                    &banned_nodes,
                    closures,
                ) {
                    let mut nodes = root_nodes[..i].to_vec();
                    nodes.extend(spur_nodes);
                    let mut edges = root_edges.to_vec();
                    edges.extend(spur_edges);
                    if seen.insert(edges.clone()) {
                        let root_cost = root_edges
                            .iter()
                            .map(|&e| self.campus.paths[e].meters)
                            .sum::<u32>();
                        candidates.push(Reverse((root_cost + cost, nodes, edges, visited)));
                    }
                }
            }
            if let Some(Reverse((cost, nodes, edges, visited))) = candidates.pop() {
                accepted.push((nodes, edges, cost, visited));
            } else {
                break;
            }
        }
        Ok(accepted
            .into_iter()
            .map(|(nodes, edges, meters, visited)| Route {
                nodes: nodes
                    .iter()
                    .map(|&i| self.campus.places[i].id.clone())
                    .collect(),
                edges: edges
                    .iter()
                    .map(|&i| self.campus.paths[i].id.clone())
                    .collect(),
                meters,
                seconds: (meters as f64 / if accessible { 0.9 } else { 1.3 }).ceil() as u32,
                visited,
            })
            .collect())
    }
}
fn distance(a: &Place, b: &Place) -> f64 {
    ((a.x as f64 - b.x as f64).powi(2) + (a.y as f64 - b.y as f64).powi(2)).sqrt()
}
