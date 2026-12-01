# The-Open-Path (PathAble)

**PathAble – Every Path Should Be Accessible to Everyone**  
A community-driven, accessibility-first campus navigation platform (pilot area: MNNIT Allahabad, Prayagraj) that computes tailored, barrier-free routes using Dijkstra's algorithm and tracks real-time infrastructure barriers through community reporting, verification voting, and administrator moderation.

---

## Architecture & Repository Structure

```text
The-Open-Path/
├── client/                  # React 19 + Vite + Tailwind CSS v4 + Leaflet frontend
│   ├── src/
│   │   ├── api/             # Axios client, resource APIs, explicit mock adapter
│   │   ├── components/      # Map, routing, reporting, profile, admin components
│   │   ├── context/         # AuthContext (JWT session state)
│   │   ├── hooks/           # React Query hooks & geolocation
│   │   ├── mock/            # Development-only demonstration JSON fixtures
│   │   ├── pages/           # App pages
│   │   ├── test/            # Vitest + Testing Library tests
│   │   └── utils/           # GeoJSON/Leaflet coordinate helpers, Zod validators
│   └── .env.example
├── server/                  # Node.js + Express + MongoDB + Mongoose backend
│   ├── data/
│   │   ├── demo/            # Demonstration seed datasets (isDemoCoordinate: true)
│   │   └── verified/        # Directory for physically surveyed GeoJSON imports
│   ├── scripts/             # seed.js, importCampusData.js, validateGraph.js, createAdmin.js
│   ├── src/
│   │   ├── algorithms/      # Pure Dijkstra, MinHeap, accessibility constraints, explanations
│   │   ├── config/          # Environment, database connection, domain constants
│   │   ├── controllers/     # Thin HTTP controllers
│   │   ├── middleware/      # Auth, RBAC, Multer upload + magic-byte check, Zod validate, errors
│   │   ├── models/          # User, Place, Pathway, Report, Vote
│   │   ├── routes/          # Express routers
│   │   ├── services/        # Business logic & cached graph service
│   │   ├── utils/           # Haversine, ApiError, asyncHandler
│   │   ├── validators/      # Zod request schemas
│   │   ├── app.js           # Express app assembly (testable without listening)
│   │   └── server.js        # Boot sequence (DB -> graph cache -> HTTP listen) & shutdown
│   ├── tests/               # Unit tests + Supertest API integration tests
│   ├── uploads/             # Uploaded barrier photos (gitignored)
│   └── .env.example
└── docs/
    ├── API.md
    ├── ARCHITECTURE.md
    ├── DATABASE_SCHEMA.md
    ├── IMPLEMENTATION_AUDIT.md
    ├── ROUTING_ALGORITHM.md
    └── VERIFICATION_WORKFLOW.md
```

---

## Tech Stack

- **Frontend (`client/`)**: React 19, Vite, JavaScript (JSX), Tailwind CSS v4, React Router DOM, TanStack React Query, Axios, Leaflet, React Leaflet, OpenStreetMap tiles, React Hook Form, Zod, Lucide React, Recharts, Sonner.
- **Backend (`server/`)**: Node.js, Express.js, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Multer, Helmet, CORS, `express-rate-limit`, Zod, Morgan.
- **Routing Engine**: In-memory adjacency list graph, binary Min-Heap priority queue, accessibility edge filtering, dual-pass Dijkstra explanation.
- **Testing**: Vitest, Testing Library, Supertest, `mongodb-memory-server`.

---

## Prerequisites

- **Node.js** v20+ (tested on Node v24)
- **MongoDB** (local `mongod` or MongoDB Atlas connection URI)

---

## Backend Setup (`server/`)

```bash
cd server
npm install
cp .env.example .env
```

### Backend Environment Variables (`server/.env.example`)
- `PORT=5000` — HTTP server port.
- `NODE_ENV=development` — `development | test | production`.
- `MONGO_URI=mongodb://127.0.0.1:27017/pathable` — MongoDB connection string.
- `JWT_SECRET` — Strong random secret (required, min 16 chars in production).
- `JWT_EXPIRES_IN=2h` — JWT expiration window.
- `CLIENT_ORIGINS=http://localhost:5173,http://127.0.0.1:5173` — Allowed CORS origins.
- `UPLOAD_DIR=uploads` — Directory for barrier photo uploads.
- `MAX_UPLOAD_MB=5` — Maximum image upload size in MB.
- `VERIFY_NET_CONFIRMATIONS=2` — Net confirmations (`confirm - dispute`) to verify a report.
- `DISPUTE_MARGIN=2` — Net disputes (`dispute - confirm`) to mark a report disputed.
- `DEFAULT_MAX_SLOPE=5`, `MAX_RAMP_SLOPE=8.33`, `MIN_WHEELCHAIR_WIDTH_M=0.9`, `SNAP_DISTANCE_M=500`.
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` — Used by `npm run create:admin` or `npm run seed`.

### Seeding, Admin Bootstrap & Running Backend

```bash
# Seed idempotent demonstration pilot data + dev accounts (development only)
npm run seed:demo

# Provision an administrator account safely via CLI / env vars
ADMIN_EMAIL=admin@mnnit.ac.in ADMIN_PASSWORD=StrongPassword123 npm run create:admin

# Validate campus graph connectivity & invariants
npm run validate:graph

# Import verified physical campus survey data (non-demo)
npm run import:campus -- --places ./data/verified/places.json --pathways ./data/verified/pathways.json

# Start backend server
npm run dev       # watch mode
npm start         # production start
```

---

## Frontend Setup (`client/`)

The React + Vite frontend lives inside [`client/`](./client) and supports both full backend integration (`VITE_USE_MOCKS=false`) and standalone development mock mode (`VITE_USE_MOCKS=true`).

### Environment Configuration

```bash
cd client
cp .env.example .env
```

`client/.env.example`:
- `VITE_API_BASE_URL=http://localhost:5000` — Base URL of the Express backend.
- `VITE_USE_MOCKS=true` — Set to `false` to connect to the live Express + MongoDB backend. **Production builds (`npm run build`) never silently fall back to mock data.**
- `VITE_AUTH_STORAGE=localStorage` — Token storage strategy (`localStorage` or `sessionStorage`).

### Available Commands

Run from inside `client/`:

```bash
npm install        # Install dependencies
npm run dev        # Start Vite dev server (http://localhost:5173)
npm run test       # Run Vitest unit and component tests
npm run lint       # Run ESLint checks
npm run build      # Create production bundle in client/dist
```

### Development Mock Accounts (`VITE_USE_MOCKS=true` or `npm run seed:demo`)
- **Standard User**: `student@mnnit.ac.in` / `password123`
- **Administrator**: `admin@mnnit.ac.in` / `admin123` (dev demo seed only)

---

## Backend Integration Endpoints

- `GET /api/health` — Database and graph cache status
- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/users/me`, `PUT /api/users/me/profile`
- `POST /api/route` — Accessibility-aware Dijkstra routing + coordinate snapping
- `GET /api/places`, `GET /api/places/:id`
- `GET /api/pathways`, `GET /api/pathways/:id`
- `GET /api/reports`, `POST /api/reports` (`multipart/form-data`), `GET /api/reports/:id`, `POST /api/reports/:id/vote`
- `GET /api/admin/stats`, `GET /api/admin/reports`, `PATCH|PUT /api/admin/reports/:id`
- `POST|PUT|DELETE /api/admin/places`, `POST|PUT|DELETE /api/admin/pathways`

---

## Testing Commands

```bash
# Backend unit + Supertest API integration tests (uses isolated in-memory MongoDB)
cd server && npm test

# Frontend Vitest unit/component tests, ESLint, and production build
cd client && npm test && npm run lint && npm run build
```

---

## Detailed Documentation

- [API Reference](./docs/API.md)
- [System Architecture](./docs/ARCHITECTURE.md)
- [Database Schema](./docs/DATABASE_SCHEMA.md)
- [Routing Algorithm](./docs/ROUTING_ALGORITHM.md)
- [Verification Workflow](./docs/VERIFICATION_WORKFLOW.md)
- [Implementation Audit](./docs/IMPLEMENTATION_AUDIT.md)

---

## Troubleshooting

- **Frontend still showing demo/mock routes**: Verify `client/.env` has `VITE_USE_MOCKS=false` and restart `npm run dev`.
- **No route found after seeding**: Ensure `npm run seed:demo` ran against the same `MONGO_URI` configured in `server/.env`, and verify `GET /api/health` reports `database.connected: true` and `graph.nodeCount > 0`.
- **CORS blocked in browser**: Ensure your frontend origin (e.g. `http://localhost:5173`) is listed in `CLIENT_ORIGINS` in `server/.env`.
