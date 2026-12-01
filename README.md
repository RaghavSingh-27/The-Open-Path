# The-Open-Path
A community-driven accessible navigation platform that finds tailored, barrier-free routes and tracks real-time infrastructure issues across a campus or neighborhood.

---

## Frontend Setup (`client/`)

The React + Vite frontend lives inside [`client/`](./client) and is designed to run independently in mock mode while backend services (`server/`) are built in parallel.

### Tech Stack
- **Core**: React 19, Vite, JavaScript (JSX)
- **Styling**: Tailwind CSS v4
- **Routing**: React Router DOM
- **Server State & API**: TanStack React Query, Axios
- **Maps**: Leaflet, React Leaflet, OpenStreetMap tiles
- **Forms & Validation**: React Hook Form, Zod
- **Icons, Charts & Toasts**: Lucide React, Recharts, Sonner

### Environment Configuration

Copy the environment template before starting local development:

```bash
cd client
cp .env.example .env
```

`client/.env.example`:
- `VITE_API_BASE_URL=http://localhost:5000` — Base URL of the Express backend.
- `VITE_USE_MOCKS=true` — Enables explicit development mock mode (`src/api/mockAdapter.js`). **Production builds (`npm run build`) never silently fall back to mock data.**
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

### Development Mock Accounts (`VITE_USE_MOCKS=true` only)
- **Standard User**: `student@mnnit.ac.in` / `password123`
- **Administrator**: `admin@mnnit.ac.in` / `admin123`

### Backend Integration Endpoints Expected by `client/src/api/`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/users/me`
- `PUT /api/users/me/profile`
- `POST /api/route`
- `GET /api/places`
- `GET /api/pathways`
- `GET /api/reports`, `POST /api/reports` (`multipart/form-data`), `GET /api/reports/:id`, `POST /api/reports/:id/vote`
- `GET /api/admin/stats` (plus admin mutations for `/api/admin/reports/:id`, `/api/admin/pathways`, `/api/admin/places`)
