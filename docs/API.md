# PathAble REST API Reference

**Base URL:** `http://localhost:5000/api`  
**Response Envelope:**
- Success: `{ "success": true, "data": <payload> }`
- Error: `{ "success": false, "error": { "code": "<ERROR_CODE>", "message": "<human message>", "details?": [...] } }`

---

## 1. Health Check

### `GET /api/health`
Returns service, MongoDB connection, and cached routing graph status.

---

## 2. Authentication

### `POST /api/auth/register`
Creates a standard user account (`role` is always forced to `'user'`).
- **Body:** `{ "name": "string", "email": "string", "password": "string (min 8)" }`
- **Response (`201`):** `{ "token": "<jwt>", "user": { "_id", "name", "email", "role", "profile", "createdAt" } }`

### `POST /api/auth/login`
Authenticates user with email & password.
- **Body:** `{ "email": "string", "password": "string" }`
- **Response (`200`):** `{ "token": "<jwt>", "user": { ... } }`

---

## 3. User Profile (Protected: `Authorization: Bearer <token>`)

### `GET /api/users/me`
Returns the authenticated user's profile.

### `PUT /api/users/me/profile`
Updates mobility accessibility preferences.
- **Body:** `{ "profile": { "wheelchair": boolean, "avoidStairs": boolean, "requireRamps": boolean, "avoidSteep": boolean, "maxSlopePercent": number (1..15) } }` (also accepts flat fields at body root).
- **Response (`200`):** Updated user object.

---

## 4. Places & Pathways

### `GET /api/places`
Returns all campus graph nodes (`Place[]`).

### `GET /api/places/:id`
Returns a single campus place.

### `GET /api/pathways`
Returns all campus graph edges (`Pathway[]`).

### `GET /api/pathways/:id`
Returns a single campus pathway.

---

## 5. Accessibility-Aware Routing

### `POST /api/route`
Optional auth (uses saved user profile when authenticated and `profile` is omitted).
- **Body:**
  ```json
  {
    "fromId": "placeObjectId (optional if fromCoords supplied)",
    "toId": "placeObjectId (optional if toCoords supplied)",
    "fromCoords": [81.8622, 25.4907],
    "toCoords": [81.8648, 25.4922],
    "profile": {
      "wheelchair": true,
      "avoidStairs": true,
      "requireRamps": true,
      "avoidSteep": true,
      "maxSlopePercent": 5
    }
  }
  ```
- **Response (`200`, route found):**
  ```json
  {
    "found": true,
    "nodes": ["..."],
    "edges": ["..."],
    "geometry": [[81.8622, 25.4907], "..."],
    "distanceM": 365,
    "baselineDistanceM": 310,
    "steps": ["Start at ..."],
    "explanation": "This accessible route (365 m) is 55 m longer ...",
    "appliedProfile": { ... },
    "warnings": []
  }
  ```
- **Response (`200`, no suitable route):**
  ```json
  {
    "found": false,
    "reason": "No accessible route could be found ...",
    "blockers": [{ "pathwayId": "...", "pathwayName": "...", "cause": "..." }],
    "appliedProfile": { ... }
  }
  ```

---

## 6. Community Barrier Reports

### `GET /api/reports`
Optional auth (populates `userVote` when signed in).
- **Query params:** `status`, `category`, `mine=true`, `search`

### `GET /api/reports/:id`
Returns full report details, timeline, and `userVote` (if signed in).

### `POST /api/reports` (Protected)
Content-Type: `multipart/form-data`
- **Fields:** `category`, `description` (10–1000 chars), `latitude`, `longitude`, `pathwayId` (optional), `placeId` (optional), `photo` (optional JPEG/PNG/WebP <= 5 MB).
- **Behavior:** Always created with `status: "pending"`; never immediately blocks a pathway.

### `POST /api/reports/:id/vote` (Protected)
- **Body:** `{ "type": "confirm" | "dispute" }`
- **Rules:** Reporter cannot vote on their own report (`403`); duplicate same-type votes return `409`; changing vote updates counters atomically; threshold evaluation may transition report to `verified` (blocking associated pathway) or `disputed`.

---

## 7. Administrator Endpoints (Protected: `role === "admin"`)

- `GET /api/admin/stats` — Aggregated counts (`summary`), `categoryBreakdown`, `statusDistribution`, `hotspots`, and `averageResolutionHours`.
- `GET /api/admin/reports` — Report moderation queue with filter support.
- `PATCH /api/admin/reports/:id` and `PUT /api/admin/reports/:id` — Body `{ "status": "pending|verified|disputed|resolved|rejected", "adminNote": "..." }`. Updates report, updates pathway status (`blocked` on verify, `open` on resolve/reject if no other active blocking reports remain), and invalidates routing graph cache.
- `POST /api/admin/places`, `PUT /api/admin/places/:id`, `DELETE /api/admin/places/:id` — Manage campus nodes (invalidates graph cache; prevents deleting nodes still referenced by pathways).
- `POST /api/admin/pathways`, `PUT /api/admin/pathways/:id`, `DELETE /api/admin/pathways/:id` — Manage campus edges (derives LineString geometry from endpoints if omitted; invalidates graph cache).
