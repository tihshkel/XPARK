<p align="center">
  <img src="./docs/brand/xpark-readme-logo.svg" alt="XPARK — logo" width="88" height="90" />
</p>

<h1 align="center">XPARK</h1>

<p align="center">
  <strong>Smart parking, built end-to-end.</strong><br />
  A full-stack platform for discovering lots, booking spots, and paying seamlessly — web app plus real-time API.
</p>

<p align="center">
  <a href="#stack">Stack</a>
  ·
  <a href="#repository-layout">Repo layout</a>
  ·
  <a href="#getting-started">Getting started</a>
  ·
  <a href="#documentation">Documentation</a>
  ·
  <a href="#roadmap">Roadmap</a>
</p>

<p align="center">
  <sub>Monorepo · Next.js · ASP.NET Core · TypeScript · Tailwind</sub>
</p>

---

## Why XPARK

XPARK ties a **polished marketing site**, **secure auth**, and a **driver dashboard** (availability, bookings, QR, loyalty, payments) to a **typed REST + SignalR** backend. One repo, clear contracts, room to scale from prototype to production.

Use the **white** mark in product (`apps/web/public/logo-xpark.svg`); the **dark** mark in `docs/brand/xpark-readme-logo.svg` is optimized for light backgrounds (e.g. GitHub).

---

## Stack

| Layer | Technology |
|-------|----------------|
| Web | **Next.js 15** (App Router), React 19, **Tailwind CSS**, shadcn-style UI, Framer Motion |
| API | **ASP.NET Core** Web API, JWT auth, SignalR (`ParkingHub`) |
| Shared | **`@xpark/shared`** — TypeScript types aligned with API contracts |

---

## Repository layout

```
XPARK/
├── apps/
│   └── web/                 # Next.js web client
├── services/
│   └── api/
│       ├── Xpark.sln
│       └── Xpark.Api/       # Web API, hubs, services
├── packages/
│   └── shared/              # Shared TS contracts
├── docs/                    # Specs, component maps, brand assets
└── scripts/                 # Tooling (e.g. document generation)
```

### Web (`apps/web`) — quick map

| Area | Purpose |
|------|---------|
| `app/(marketing)/` | Landing `/` |
| `app/auth/*` | `/auth/login`, `/auth/register` |
| `app/app/*` | `/app/dashboard`, `/app/find` (JWT-guarded) |
| `components/ui/` | Primitives and reusable widgets |
| `components/blocks/` | Hero, sidebar, marketing sections |
| `lib/`, `hooks/`, `types/` | Utilities and front-end types |

Full route and dashboard behavior: [`docs/project-logic.md`](docs/project-logic.md).

### API (`services/api/Xpark.Api`)

| Area | Purpose |
|------|---------|
| `Controllers/` | Auth, parking lots, bookings, etc. |
| `Hubs/` | SignalR — `availabilityChanged` on booking events |
| `Services/` | JWT issuance (`JwtTokenService`) |
| `Infrastructure/` | Data access (currently in-memory `XparkDataStore`) |
| `Models/`, `DTOs/` | Domain + API shapes |

---

## Getting started

### Prerequisites

- **Node.js 20+** and npm  
- **.NET 8** SDK  
- **JWT** secret shared between web middleware and API (≥ 32 characters)

### 1. Configure the web app

Copy [`apps/web/.env.example`](apps/web/.env.example) to `apps/web/.env.local`.

- **`JWT_SECRET`** — must match **`Jwt:Key`** in [`services/api/Xpark.Api/appsettings.json`](services/api/Xpark.Api/appsettings.json).  
- **`XPARK_API_URL`** — API base URL (default profile often uses `http://localhost:5052`).

### 2. Run the API

```bash
cd services/api/Xpark.Api && dotnet run --launch-profile http
```

### 3. Run the web app

```bash
cd apps/web && npm install && npm run dev
```

Open the marketing site at `http://localhost:3000`. Register at `/auth/register`, then use `/app/*` with the **httpOnly** session cookie. Public routes (e.g. `/`) stay unauthenticated.

### Build checks

```bash
# Web
cd apps/web && npm run build

# API
cd services/api && dotnet build Xpark.sln
```

---

## Documentation

| Doc | Content |
|-----|---------|
| [`docs/project-logic.md`](docs/project-logic.md) | Routing, dashboard tabs, middleware, limitations |
| [`docs/xpark-promt.md`](docs/xpark-promt.md) | Product requirements |
| [`docs/xpark-components-mapping.md`](docs/xpark-components-mapping.md) | UI ↔ features mapping |

---

## Roadmap

1. **Persistence** — Replace in-memory store with a real database and migrations.  
2. **Payments** — Production payment provider + webhook reconciliation.  
3. **Real-time** — Wire the dashboard to `ParkingHub` for live lot availability (server already broadcasts on book/cancel).  
4. **Ops** — CI, env templates, and deployment guides per environment.

---

<p align="center">
  <sub>Built with focus on clarity, security, and a great driver experience.</sub>
</p>
