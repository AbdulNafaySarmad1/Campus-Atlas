mod graph;
mod intent;
use axum::{
    Json, Router,
    extract::State,
    http::{HeaderName, HeaderValue, StatusCode},
    routing::{get, post},
};
use graph::{Algorithm, Campus, Graph, Route};
use rusqlite::{Connection, params};
use serde::{Deserialize, Serialize};
use std::{collections::HashSet, sync::Arc};
use tower_http::{
    services::{ServeDir, ServeFile},
    set_header::SetResponseHeaderLayer,
};
#[derive(Clone)]
struct App {
    campus: Arc<Campus>,
}
#[derive(Deserialize)]
struct Request {
    from: String,
    to: String,
    #[serde(default)]
    accessible: bool,
    #[serde(default)]
    algorithm: Algorithm,
    #[serde(default)]
    blocked: Vec<String>,
}
#[derive(Serialize)]
struct Routes {
    routes: Vec<Route>,
}
type ApiError = (StatusCode, Json<serde_json::Value>);
fn error(message: &str) -> ApiError {
    (
        StatusCode::BAD_REQUEST,
        Json(serde_json::json!({"error":message})),
    )
}
async fn route(State(app): State<App>, Json(req): Json<Request>) -> Result<Json<Routes>, ApiError> {
    if req.blocked.len() > app.campus.paths.len()
        || req
            .blocked
            .iter()
            .any(|id| !app.campus.paths.iter().any(|p| &p.id == id))
    {
        return Err(error("unknown or excessive closures"));
    }
    let graph = Graph::new(&app.campus).map_err(|_| error("invalid campus"))?;
    let routes = graph
        .routes(
            &req.from,
            &req.to,
            req.accessible,
            req.algorithm,
            3,
            &req.blocked.into_iter().collect::<HashSet<_>>(),
        )
        .map_err(error)?;
    Ok(Json(Routes { routes }))
}
#[derive(Deserialize)]
struct Ask {
    query: String,
}
async fn ask(
    State(app): State<App>,
    Json(req): Json<Ask>,
) -> Result<Json<intent::Intent>, ApiError> {
    if req.query.len() > 500 || req.query.trim().is_empty() {
        return Err(error("query must contain 1–500 bytes"));
    }
    Ok(Json(intent::interpret(&app.campus, &req.query).await))
}
fn load(path: &str) -> Result<Campus, Box<dyn std::error::Error>> {
    let mut c = Connection::open(path)?;
    c.execute_batch("PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS campus (id INTEGER PRIMARY KEY CHECK(id=1), data TEXT NOT NULL);")?;
    let tx = c.transaction()?;
    tx.execute(
        "INSERT OR IGNORE INTO campus(id,data) VALUES(1,?1)",
        params![include_str!("campus.json")],
    )?;
    let data: String = tx.query_row("SELECT data FROM campus WHERE id=1", [], |r| r.get(0))?;
    let campus: Campus = serde_json::from_str(&data)?;
    Graph::new(&campus)?;
    tx.commit()?;
    Ok(campus)
}
fn app(campus: Campus) -> Router {
    Router::new()
        .route(
            "/api/health",
            get(|| async { Json(serde_json::json!({"status":"ok"})) }),
        )
        .route(
            "/api/campus",
            get(|State(s): State<App>| async move { Json((*s.campus).clone()) }),
        )
        .route("/api/routes", post(route))
        .route("/api/intent", post(ask))
        .layer(axum::extract::DefaultBodyLimit::max(16384))
        .with_state(App {
            campus: Arc::new(campus),
        })
}
#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    tracing_subscriber::fmt::init();
    let db = std::env::var("ATLAS_DB").unwrap_or_else(|_| "atlas.sqlite".into());
    let dist = std::env::var("ATLAS_DIST").unwrap_or_else(|_| "../frontend/dist".into());
    let app = app(load(&db)?).fallback_service(
        ServeDir::new(&dist).not_found_service(ServeFile::new(format!("{dist}/index.html"))),
    )
    .layer(SetResponseHeaderLayer::if_not_present(HeaderName::from_static("x-content-type-options"), HeaderValue::from_static("nosniff")))
    .layer(SetResponseHeaderLayer::if_not_present(HeaderName::from_static("content-security-policy"), HeaderValue::from_static("default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; img-src 'self' data:")))
    .layer(SetResponseHeaderLayer::if_not_present(HeaderName::from_static("referrer-policy"), HeaderValue::from_static("no-referrer")));
    let addr = std::env::var("ATLAS_BIND").unwrap_or_else(|_| "127.0.0.1:8787".into());
    let listener = tokio::net::TcpListener::bind(&addr).await?;
    tracing::info!(%addr,"Campus Atlas ready");
    axum::serve(listener, app).await?;
    Ok(())
}
#[cfg(test)]
mod tests {
    use super::*;
    use axum::{
        body::{Body, to_bytes},
        http::Request as Http,
    };
    use tower::ServiceExt;
    fn campus() -> Campus {
        load(":memory:").unwrap()
    }
    #[test]
    fn independent_shortest_path_oracle() {
        let c = campus();
        let n = c.places.len();
        let lookup = |id: &str| c.places.iter().position(|p| p.id == id).unwrap();
        let mut expected = vec![vec![u32::MAX; n]; n];
        for (i, row) in expected.iter_mut().enumerate() {
            row[i] = 0;
        }
        for p in &c.paths {
            let a = lookup(&p.from);
            let b = lookup(&p.to);
            expected[a][b] = expected[a][b].min(p.meters);
            expected[b][a] = expected[b][a].min(p.meters);
        }
        for k in 0..n {
            for i in 0..n {
                for j in 0..n {
                    expected[i][j] =
                        expected[i][j].min(expected[i][k].saturating_add(expected[k][j]));
                }
            }
        }
        let g = Graph::new(&c).unwrap();
        for (i, a) in c.places.iter().enumerate() {
            for (j, b) in c.places.iter().enumerate() {
                let r = g
                    .routes(&a.id, &b.id, false, Algorithm::Dijkstra, 3, &HashSet::new())
                    .unwrap();
                assert_eq!(r[0].meters, expected[i][j]);
            }
        }
    }
    #[test]
    fn route_properties() {
        let c = campus();
        let g = Graph::new(&c).unwrap();
        for a in &c.places {
            for b in &c.places {
                let r = g
                    .routes(&a.id, &b.id, false, Algorithm::Dijkstra, 3, &HashSet::new())
                    .unwrap();
                let t = g
                    .routes(&a.id, &b.id, false, Algorithm::Astar, 3, &HashSet::new())
                    .unwrap();
                assert_eq!(r[0].meters, t[0].meters);
                assert!(r.windows(2).all(|w| w[0].meters <= w[1].meters));
                for p in r {
                    assert_eq!(p.nodes.iter().collect::<HashSet<_>>().len(), p.nodes.len());
                    assert_eq!(p.nodes.len(), p.edges.len() + 1);
                }
            }
        }
    }
    #[test]
    fn yen_matches_exhaustive_enumeration() {
        let c = campus();
        let graph = Graph::new(&c).unwrap();
        fn enumerate(
            c: &Campus,
            at: &str,
            end: &str,
            visited: &mut HashSet<String>,
            cost: u32,
            out: &mut Vec<u32>,
        ) {
            if at == end {
                out.push(cost);
                return;
            }
            visited.insert(at.into());
            for edge in &c.paths {
                let next = if edge.from == at {
                    &edge.to
                } else if edge.to == at {
                    &edge.from
                } else {
                    continue;
                };
                if !visited.contains(next) {
                    enumerate(c, next, end, visited, cost + edge.meters, out);
                }
            }
            visited.remove(at);
        }
        for a in &c.places {
            for b in &c.places {
                let mut expected = Vec::new();
                enumerate(&c, &a.id, &b.id, &mut HashSet::new(), 0, &mut expected);
                expected.sort_unstable();
                expected.truncate(3);
                let actual = graph
                    .routes(&a.id, &b.id, false, Algorithm::Dijkstra, 3, &HashSet::new())
                    .unwrap();
                assert_eq!(
                    actual.iter().map(|r| r.meters).collect::<Vec<_>>(),
                    expected
                );
            }
        }
        let normal = graph
            .routes(
                "gate",
                "engineering",
                false,
                Algorithm::Dijkstra,
                3,
                &HashSet::new(),
            )
            .unwrap();
        let closed = graph
            .routes(
                "gate",
                "engineering",
                false,
                Algorithm::Dijkstra,
                3,
                &HashSet::from(["p9".into()]),
            )
            .unwrap();
        assert!(closed[0].meters > normal[0].meters);
        assert!(closed.iter().all(|r| !r.edges.contains(&"p9".into())));
    }
    #[test]
    fn closure_and_access() {
        let c = campus();
        let g = Graph::new(&c).unwrap();
        assert!(
            g.routes(
                "gate",
                "library",
                true,
                Algorithm::Dijkstra,
                3,
                &HashSet::from(["p1".into()])
            )
            .unwrap()
            .is_empty()
        );
        let r = g
            .routes(
                "student",
                "engineering",
                true,
                Algorithm::Astar,
                3,
                &HashSet::new(),
            )
            .unwrap();
        assert!(r.iter().all(|p| !p.edges.contains(&"p9".into())));
        assert!(
            g.routes(
                "bad",
                "gate",
                false,
                Algorithm::Dijkstra,
                1,
                &HashSet::new()
            )
            .is_err()
        );
    }
    #[tokio::test]
    async fn api() {
        let a = app(campus());
        let r = a
            .clone()
            .oneshot(
                Http::post("/api/routes")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"from":"gate","to":"library"}"#))
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(r.status(), 200);
        let v: serde_json::Value =
            serde_json::from_slice(&to_bytes(r.into_body(), 100000).await.unwrap()).unwrap();
        assert_eq!(v["routes"][0]["meters"], 248);
        let r = a
            .oneshot(
                Http::post("/api/routes")
                    .header("content-type", "application/json")
                    .body(Body::from(r#"{"from":"no","to":"library"}"#))
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(r.status(), 400);
    }
}
