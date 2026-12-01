# PathAble System Architecture

## 1. High-Level Three-Tier Design

PathAble follows a modular three-tier architecture designed around two pure domain cores:

1. **Client (`client/`)**: React 19 + Vite + Tailwind CSS v4 + React Leaflet + TanStack React Query. Acts as a thin accessible presentation layer that sends mobility constraints to the backend and renders returned routes, barrier overlays, and verification state.
2. **API & Domain Server (`server/`)**: Node.js + Express.js REST API using layered separation:
   - `routes/` -> HTTP endpoint mapping + middleware chains (`auth`, `admin`, `validate`, `upload`, rate limiting)
   - `controllers/` -> Thin HTTP adapters (`asyncHandler`)
   - `services/` -> Business workflows (`reportService`, `voteService`, `pathwayService`, `placeService`, `statsService`, `routingService`, `graphService`)
   - `algorithms/` -> Pure Dijkstra, MinHeap, constraint filtering, and route explanation modules (zero Express/Mongoose imports)
3. **Persistence (`MongoDB` via Mongoose)**: Five collections (`users`, `places`, `pathways`, `reports`, `votes`) with geospatial `2dsphere` and uniqueness indexes.

---

## 2. Core Data Flows

### Flow A — Accessibility-Aware Route Calculation
1. Client sends `POST /api/route` with origin/destination IDs (or `[lng, lat]` coordinates) and mobility profile.
2. `routingService` resolves coordinates via Haversine nearest-node snapping if needed and retrieves the cached adjacency graph from `graphService`.
3. `computeRouteFromGraph` runs Dijkstra twice:
   - **Baseline**: unrestricted open pathways (`status === 'open'`)
   - **Accessible**: pathways filtered by `isEdgeAllowed(edge, dir, profile)`
4. `explain.js` produces human-readable turn-by-turn steps and compares the accessible route against the baseline detour (or identifies exact blockers when no route exists).

### Flow B — Community Barrier Reporting & Verification
1. Authenticated user submits `POST /api/reports` (`multipart/form-data`, optional photo checked via MIME + magic bytes).
2. `reportService.createReport` saves the report as `pending` — routing is unaffected.
3. Community members confirm or dispute via `POST /api/reports/:id/vote`.
4. `voteService` enforces one-vote-per-user (`Vote` unique `{ report, user }` index) and atomically updates counters.
5. `reportService.evaluateThreshold` checks verification thresholds. Verified reports call `pathwayService.blockPathway`, adding the report to `activeBlockingReports`, marking the pathway `blocked`, and invalidating the in-memory graph cache.
6. Administrators resolve reports via `PATCH/PUT /api/admin/reports/:id`. `pathwayService.reopenPathwayIfClear` reopens the pathway only when `activeBlockingReports` is empty and no other `verified` reports reference it.

---

## 3. Security Controls

- **Helmet** HTTP security headers (`crossOriginResourcePolicy: cross-origin` for static uploaded images).
- **CORS** strict origin allowlist (`CLIENT_ORIGINS`).
- **Rate Limiting** globally on `/api` and stricter limits on `/api/auth/login` and `/api/auth/register`.
- **Input Sanitization & Validation**: Recursive stripping of `$`-prefixed and `.`-containing keys plus Zod schema validation.
- **Authentication & RBAC**: `bcryptjs` password hashing (12 rounds), short-lived JWT (`2h` default), forced `role: 'user'` on public registration, and server-side `adminMiddleware` on all `/api/admin/*` endpoints.
- **Safe Uploads**: Multer disk storage with randomized filenames, 5 MB limit, MIME allowlist, and magic-byte header verification (`JPEG`, `PNG`, `WebP`).
