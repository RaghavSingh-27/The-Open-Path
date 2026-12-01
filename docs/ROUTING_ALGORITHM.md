# Accessibility-Aware Routing Algorithm

PathAble models the campus pedestrian network as a weighted graph \( G = (V, E) \) where places are vertices \( V \) and pathways are directed edges \( E \). Every bidirectional pathway produces two directed entries (`forward` and `reverse`) so directional uphill slopes can be evaluated accurately.

---

## 1. Pure Engine Modules (`server/src/algorithms/`)

- `minHeap.js`: Binary Min-Heap priority queue (`push`, `pop`, `peek`, `isEmpty`) running in \( O(\log V) \) per operation.
- `constraints.js`: Evaluates hard accessibility constraints (`diagnoseEdgeViolations`, `isEdgeAllowed`).
- `dijkstra.js`: Generic Dijkstra shortest-path search (`O((V + E) log V)`) with early destination exit and stale-entry skipping.
- `explain.js`: Builds GeoJSON route geometry, step-by-step accessible instructions, detour explanations, and diagnostic no-route blocker reports.

---

## 2. Hard Filtering Rules

Before relaxing or computing any path, `isEdgeAllowed(edge, dir, profile)` excludes an edge if **any** of the following apply:

1. **Operational Status**: `edge.status !== 'open'` (excludes `blocked` and `under_repair` pathways).
2. **Stairs**: `(profile.wheelchair || profile.avoidStairs) && edge.hasStairs`.
3. **Ramp / Lift Requirement**: `profile.requireRamps && hasElevationChange && !edge.hasRamp && !edge.hasLift` where `hasElevationChange` holds if `edge.hasStairs`, `|slopePercent| > 2`, or `edge.type` is `ramp`/`steps`.
4. **Directional Uphill Slope**:
   - `effectiveSlope = dir === 'reverse' ? -edge.slopePercent : edge.slopePercent`
   - Excluded when `(profile.avoidSteep || profile.wheelchair) && effectiveSlope > profile.maxSlopePercent`.
5. **Clear Width**: `profile.wheelchair && edge.widthM != null && edge.widthM < MIN_WHEELCHAIR_WIDTH_M` (default `0.9 m`).

---

## 3. Dual-Pass Explanation & No-Route Diagnostics

1. **Dual-Pass Execution**:
   - **Baseline Dijkstra**: runs with `isAllowed = (edge) => edge.status === 'open'`.
   - **Accessible Dijkstra**: runs with `isAllowed = (edge, dir) => isEdgeAllowed(edge, dir, profile)`.
   - Comparing the two reveals the exact detour length and which barriers on the shortest physical path were avoided.
2. **No-Route Handling**:
   - PathAble **never** silently falls back to returning an inaccessible route.
   - Instead, `explainNoRoute` runs a diagnostic pass that prioritizes profile-compliant edges (ignoring `status` first, then minimizing constraint penalties) to identify the exact pathways causing disconnection and returns `{ found: false, reason, blockers }`.

---

## 4. Coordinate Snapping & Graph Caching

- When `fromCoords` or `toCoords` (`[lng, lat]`) is supplied (e.g. from browser geolocation), `snapCoordsToNearestNode` locates the nearest graph `Place` using Haversine distance within `SNAP_DISTANCE_M` (`500 m`).
- `graphService.js` caches the adjacency list in memory and automatically invalidates it whenever pathways or places are created, updated, deleted, blocked, or reopened.
