# Security notes

This is a local read-only demo, not a production security certification.

Trust boundaries: browser inputs, optional model responses, local SQLite snapshot and environment settings. Client never supplies graph weights or model URLs through API. JSON body size and graph size are bounded. All endpoint IDs and closure IDs are validated. Parameterized SQLite statements, loopback default and no cross-origin access grant. Response headers set CSP, nosniff and no-referrer.

AI: optional loopback Ollama only; timeout 8s, redirects disabled, no credentials, structured output and known-ID validation. User instructions inside the prompt are untrusted. The model has no tools or persistence and cannot compute authoritative distance; Rust does. Deterministic fallback remains available. A malicious local model can still choose wrong known endpoints, which users must verify. Do not use for emergency navigation.

Closure simulations are request-local, not persistent administrative state. No admin operation is exposed. Before external deployment add auth/RBAC, rate limits, concurrency bounds, secure transport, audit logging, and dependency/security scans. Snapshot file is an operator-managed local trust boundary. No live campus data or personal data is included.
