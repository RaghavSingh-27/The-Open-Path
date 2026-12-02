# PathAble Implementation Audit & Integration Analysis

**Project:** PathAble – Every Path Should Be Accessible to Everyone (`The-Open-Path`)  
**Pilot Area:** MNNIT Allahabad, Prayagraj, Uttar Pradesh, India  
**Branch:** `feature/backend-core`  
**Audit Date:** 2026-12-01  

---

## 1. Executive Summary

The `client/` directory contains a well-structured React 19 + Vite + Tailwind CSS v4 + Leaflet frontend built against an explicit mock adapter (`client/src/api/mockAdapter.js`). The `server/` backend, MongoDB schemas, Dijkstra accessibility routing engine, community verification workflow, file upload storage, and documentation (`docs/`) do not yet exist in the repository.

This audit catalogs all existing frontend functionality, exact API contracts, database requirements, testing strategy, and compatibility adjustments needed to deliver a complete, verified full-stack application without breaking the existing frontend or its mock mode.

---

## 2. Existing Functionality (`client/`)

### 2.1 Pages (`client/src/pages/`)
- `LandingPage.jsx`: Overview, project mission, navigation links.
- `Login.jsx` & `Register.jsx`: React Hook Form + Zod validation (`loginSchema`, `registerSchema`), dev-only mock account quick-fill buttons gated behind `USE_MOCKS`.
- `MapPage.jsx`: Interactive Leaflet map + `RoutePanel`, geolocation origin support, click-to-select start/end markers, report marker toggle, refresh controls.
- `Profile.jsx`: Authenticated user account summary and `ProfileForm` updating `user.profile`.
- `ReportPage.jsx`: Authenticated barrier reporting form paired with interactive click-to-pin Leaflet map (`?pathwayId=...` pre-selection supported).
- `ReportsListPage.jsx`: Filterable community reports list (`status`, `category`, `search`, `mine`).
- `ReportDetails.jsx`: Detailed report view with photo display, coordinates, admin note, `VoteButtons`, and `ReportTimeline`.
- `AdminDashboard.jsx`: Tabbed admin interface (`Report Queue`, `Pathways`, `Places`, `Analytics` with Recharts).
- `NotFound.jsx`: 404 fallback page.

### 2.2 API Layer & State (`client/src/api/`, `client/src/context/`, `client/src/hooks/`)
- `config.js`: Reads `VITE_API_BASE_URL`, `VITE_USE_MOCKS` (strictly `import.meta.env.DEV === true && import.meta.env.VITE_USE_MOCKS === 'true'`, never active in production builds), and `VITE_AUTH_STORAGE`.
- `client.js`: Axios instance with `Bearer` token injection, automatic `FormData` multipart boundary handling, standardized error normalization (`normalizeApiError`), and global 401 unauthorized callback.
- `AuthContext.jsx`: Session persistence in `localStorage`/`sessionStorage`, initial `GET /api/users/me` session verification, `login`, `register`, `logout`, `updateUserState`.
- `hooks/`: TanStack React Query wrappers (`usePlaces`, `usePathways`, `useReports`, `useReportDetails`, `useCreateReport`, `useVoteReport`, `useRoute`, `useGeolocation`).

### 2.3 Existing Frontend Tests (`client/src/test/`)
- `coordinates.test.js`: GeoJSON `[lng, lat]` <-> Leaflet `[lat, lng]`, bounds, formatters, Zod validation.
- `authAndMock.test.jsx`: Login/Register form validation, `ProtectedRoute`/`AdminRoute` guards, mock `findRoute` contract.
- `components.test.jsx`: `RouteExplanation` (`aria-live`), `RoutePanel`, `VoteButtons`, `ReportStatusBadge`.

---

## 3. Exact Frontend API Contracts

All API modules unwrap `response.data?.data ?? response.data`. Returning `{ success: true, data: ... }` satisfies every endpoint cleanly.

| Endpoint | Method(s) | Request Payload / Query | Expected Response `data` |
|---|---|---|---|
| `/api/auth/register` | `POST` | `{ name, email, password }` | `{ token, user }` |
| `/api/auth/login` | `POST` | `{ email, password }` | `{ token, user }` |
| `/api/users/me` | `GET` | Bearer JWT | `user` (or `{ user }`) |
| `/api/users/me/profile` | `PUT` | `{ profile: { wheelchair, avoidStairs, requireRamps, avoidSteep, maxSlopePercent } }` | `user` (or `{ user }`) |
| `/api/places` | `GET` | — | `Place[]` (or `{ places }`) |
| `/api/pathways` | `GET` | — | `Pathway[]` (or `{ pathways }`) |
| `/api/route` | `POST` | `{ fromId?, toId?, fromCoords?, toCoords?, profile? }` | `{ found, nodes, edges, geometry, distanceM, baselineDistanceM, steps, explanation }` or `{ found: false, reason, blockers }` |
| `/api/reports` | `GET` | `?status=&category=&mine=&search=` | `Report[]` |
| `/api/reports` | `POST` | `multipart/form-data` (`category`, `description`, `pathwayId?`, `placeId?`, `latitude`, `longitude`, `photo?`) | `Report` |
| `/api/reports/:id` | `GET` | — | `Report` (with `userVote` if authenticated) |
| `/api/reports/:id/vote` | `POST` | `{ type: 'confirm' \| 'dispute' }` | Updated `Report` |
| `/api/admin/stats` | `GET` | Bearer Admin JWT | `{ summary, categoryBreakdown, statusDistribution, hotspots }` |
| `/api/admin/reports` | `GET` | `?status=&category=&search=` | `Report[]` |
| `/api/admin/reports/:id` | `PATCH`, `PUT` | `{ status, adminNote? }` | Updated `Report` |
| `/api/admin/places` | `POST` | `{ name, code, type, isSearchable, location, accessibility }` | Created `Place` |
| `/api/admin/places/:id` | `PUT` | Same as POST (partial allowed) | Updated `Place` |
| `/api/admin/places/:id` | `DELETE` | — | `{ deleted: true, id }` |
| `/api/admin/pathways` | `POST` | `{ name, from, to, lengthM, slopePercent, widthM, hasStairs, hasRamp, hasLift, bidirectional, surface, status, geometry? }` | Created `Pathway` |
| `/api/admin/pathways/:id` | `PUT` | Same as POST (partial allowed) | Updated `Pathway` |
| `/api/admin/pathways/:id` | `DELETE` | — | `{ deleted: true, id }` |
| `/api/health` | `GET` | — | `{ status: 'ok', db: ..., graphLoaded: ... }` |

---

## 4. Compatibility Gaps & Design Resolutions

1. **HTTP Verb Mismatch on Admin Report Update**:
   - *Gap*: `client/src/api/admin.js` uses `PATCH /api/admin/reports/:id`, while external specifications also reference `PUT /api/admin/reports/:id`.
   - *Resolution*: Mount both `router.patch('/reports/:id', ...)` and `router.put('/reports/:id', ...)` on the backend admin router.

2. **Pathway & Report Status / Category Enums**:
   - *Gap*: Existing frontend (`formatters.js`, `pathways.json`, `PathwayManagement.jsx`) uses pathway statuses `open`, `blocked`, `under_repair` and report categories `broken_ramp`, `stairs`, `narrow_pathway`, `blocked_pathway`, `uneven_surface`, `other` (whereas prose docs also mention `blocked_path`, `damaged_lift`, `steep_slope`, `damaged_footpath`).
   - *Resolution*: Store canonical frontend pathway statuses (`open`, `blocked`, `under_repair`) so `PathwayLayer` and `PathwayStatusBadge` render accurately without frontend rewrites; map/accept any alias inputs cleanly. Support the union of frontend and specification report categories in Mongoose & validation.

3. **Auto-generated Pathway Geometry on Admin Creation**:
   - *Gap*: `PathwayManagement.jsx` submits `{ name, from, to, lengthM, ... }` without a `geometry` LineString.
   - *Resolution*: In `pathwayService.createPathway` / `updatePathway`, when `geometry` is omitted, derive `geometry: { type: 'LineString', coordinates: [fromPlace.location.coordinates, toPlace.location.coordinates] }` from the referenced `Place` records.

4. **Geolocation Coordinate Snapping (`fromCoords` / `toCoords`)**:
   - *Gap*: `MapPage.jsx` allows "Use my location", sending `fromCoords: [lng, lat]` with `fromId: undefined`.
   - *Resolution*: `routingService` will snap `[lng, lat]` to the nearest graph `Place` node using Haversine distance (configurable `SNAP_DISTANCE_M`, e.g., 500 m campus radius / nearest node fallback warning) before running Dijkstra.

5. **Uploaded Photo URLs (`photoUrl`)**:
   - *Gap*: `ReportCard.jsx` and `ReportDetails.jsx` render `<img src={report.photoUrl} />`. In local dev (`client` on `:5173`, `server` on `:5000`), relative `/uploads/...` paths need either a Vite dev proxy or `API_BASE_URL` prefixing.
   - *Resolution*: Configure Vite dev server proxy for `/api` and `/uploads` in `client/vite.config.js`, and add a safe URL helper on the client if `API_BASE_URL` is configured for cross-origin deployments.

6. **Profile Request Body Shape**:
   - *Gap*: `client/src/api/users.js` sends `{ profile: { ... } }` to `PUT /api/users/me/profile`, while direct API callers may send `{ wheelchair, ... }` at the root.
   - *Resolution*: Validator & controller accept both `{ profile: { ... } }` and flat profile fields.

7. **Report Timeline & Denormalized Display Fields**:
   - *Gap*: `ReportCard.jsx`, `ReportDetails.jsx`, and `ReportQueue.jsx` read `pathwayName`, `placeName`, `photoUrl`, `userVote`, `reporter: { _id, name }`, and `timeline`.
   - *Resolution*: Backend `Report` model stores `timeline` entries on creation, voting transitions, and admin actions, and report serialization populates/attaches `pathwayName`, `placeName`, `photoUrl`, `reporter`, and `userVote` (when authenticated).

8. **Demo vs. Verified Campus Data Integrity**:
   - *Requirement*: Never present demonstration coordinates as verified real-world MNNIT Allahabad survey data.
   - *Resolution*: Store demo seed datasets under `server/data/demo/` with `isDemoCoordinate: true`, separate from `server/data/verified/` and provide a documented import script (`server/scripts/importCampusData.js`) + `server/scripts/seed.js`.

---

## 5. Missing Functionality to Build

### 5.1 Backend (`server/`)
- Express app (`app.js`), server boot sequence (`server.js`), graceful shutdown.
- Configuration & constants (`config/environment.js`, `config/constants.js`, `config/database.js`).
- Security & core middleware: `helmet`, `cors`, `express-rate-limit`, NoSQL injection sanitization, Zod request validation, Multer image upload (MIME + magic-byte/extension + 5 MB limit + random filenames), JWT `auth` & `optionalAuth`, `requireRole('admin')`, centralized `errorHandler`.
- Mongoose models: `User`, `Place`, `Pathway`, `Report`, `Vote` with proper validation and indexes (`2dsphere`, unique email, unique `{ report, user }` vote).
- Pure Routing Engine (`src/routing/`): `minHeap.js`, `constraints.js`, `dijkstra.js`, `graph.js` (cached adjacency list + invalidation), `explain.js`, `index.js`.
- Services: `authService.js`, `userService.js`, `placeService.js`, `pathwayService.js`, `reportService.js`, `voteService.js`, `statsService.js`, `routingService.js`.
- Seed & graph validation scripts (`scripts/seed.js`, `scripts/validateGraph.js`, `scripts/importCampusData.js`, `scripts/createAdmin.js`).

### 5.2 Testing & QA
- Backend unit tests: MinHeap, Dijkstra, accessibility constraints, explanation generation, password hashing, JWT utilities, report verification threshold state machine, vote uniqueness.
- Backend API integration tests (Supertest + isolated test MongoDB): auth, profile, places, pathways, routing (accessible vs unrestricted vs no-route), reports + photo upload, voting + duplicate vote rejection + threshold auto-verification, admin RBAC, admin stats, report resolution & pathway reopening.
- Frontend verification: existing Vitest suite, new integration checks if needed, ESLint, production build (`vite build`).

### 5.3 Documentation (`docs/` & `README.md`)
- `docs/API.md`
- `docs/ARCHITECTURE.md`
- `docs/DATABASE_SCHEMA.md`
- `docs/ROUTING_ALGORITHM.md`
- `docs/VERIFICATION_WORKFLOW.md`
- `README.md` updates preserving existing frontend docs.

---

## 6. Post-Implementation Verification Summary

- All backend modules (`models/`, `algorithms/`, `services/`, `controllers/`, `routes/`, `middleware/`, `validators/`, `scripts/`, `data/`) implemented and verified.
- Backend Vitest suite (`tests/routing.unit.test.js`, `tests/auth.unit.test.js`, `tests/verification.unit.test.js`, `tests/api.integration.test.js`): **16/16 tests passing** against isolated `mongodb-memory-server`.
- Frontend integration updates (`client/vite.config.js` dev proxy & test env, `client/src/api/config.js` `resolveMediaUrl`, `ReportCard.jsx`, `ReportDetails.jsx`): **18/18 Vitest tests passing**, ESLint clean, `vite build` succeeds.
- External dependency note: Running against a persistent MongoDB deployment requires provisioning a local `mongod` or MongoDB Atlas URI in `server/.env`, and real-world MNNIT Allahabad deployment requires importing physically surveyed GeoJSON via `server/scripts/importCampusData.js`.

