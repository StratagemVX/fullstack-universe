# Fullstack Universe

**Zero-to-Production Interactive Frontend & Backend Engineering Laboratory**

Fullstack Universe (`api-universe`) is an interactive, editorial-textbook-styled full-stack engineering laboratory. It unifies **24 structured tracks (240 modules)**, **480 graded exercises**, **24 rubric-backed track capstones**, **37 deterministic 2.5D isometric SVG scene families**, a **7-layer semantic zoom architecture explorer**, and a live **Node.js + SQLite + WebSocket** backend into one cohesive learning environment.

---

## Table of Contents

- [Platform Highlights & Metrics](#platform-highlights--metrics)
- [Flagship Scenario: Robotics Workshop (1 Seat Left)](#flagship-scenario-robotics-workshop-1-seat-left)
- [Visual Tour & Screenshots](#visual-tour--screenshots)
  - [1. Home, Robotics Trace, Directory & Mobile](#1-home-robotics-trace-directory--mobile)
  - [2. Learning Paths, Roadmap & Curriculum](#2-learning-paths-roadmap--curriculum)
  - [3. 2.5D Isometric Engine & Architecture Explorer](#3-25d-isometric-engine--architecture-explorer)
  - [4. Interactive Frontend, Backend, Testing & Security Labs](#4-interactive-frontend-backend-testing--security-labs)
  - [5. Protocol & Observability Labs](#5-protocol--observability-labs)
  - [6. Capstones, Progress, Reference & Credits](#6-capstones-progress-reference--credits)
- [Monorepo Architecture](#monorepo-architecture)
- [Curriculum Breakdown (24 Tracks / 240 Modules)](#curriculum-breakdown-24-tracks--240-modules)
- [2.5D Isometric Visualization Engine](#25d-isometric-visualization-engine)
- [Backend API & Protocol Surface](#backend-api--protocol-surface)
- [Security & Persistence Guarantees](#security--persistence-guarantees)
- [Design System & Accessibility](#design-system--accessibility)
- [Quickstart & Local Development](#quickstart--local-development)
- [Testing & Verification](#testing--verification)
- [Deployment (Vercel)](#deployment-vercel)
- [Credits, Attribution & References](#credits-attribution--references)

---

## Platform Highlights & Metrics

All counts and routes are driven deterministically from `CURRICULUM_MANIFEST` (`packages/curriculum/src/index.ts`, version `2.0.0`):

| Metric | Count | Details |
| :--- | :--- | :--- |
| **Curriculum Tracks** | `24` | `12` Frontend (`F01`–`F12`) + `12` Backend (`B01`–`B12`) |
| **Learning Modules** | `240` | `120` Frontend modules + `120` Backend modules |
| **Graded Exercises** | `480` | Prediction & execution checks; passing assertions unlock mastery |
| **Track Capstones** | `24` | One rubric-backed capstone project per track (`/projects`) |
| **2.5D Scene Families** | `37` | `17` API + `12` Frontend + `8` Testing & Security (`/visual-lab`) |
| **Architecture Layers** | `7` | Semantic zoom explorer from browser pixels to disk (`/2.5d-world`) |
| **Interview Questions** | `240` | Explain → Debug → Design prompts (`/interview-prep`) |
| **Encyclopedia & Glossary** | `6` + `8` | Deep-dive engineering guides & beginner-friendly definitions |
| **Backend Endpoints** | `66` + `WS` | Express REST v1, GraphQL, gRPC/Connect, SOAP, JSON-RPC, SSE, WebSocket |

---

## Flagship Scenario: Robotics Workshop (1 Seat Left)

Instead of teaching frontend and backend in isolation, the home experience (`/`) centers on a single concrete interaction: **reserving the last seat in a synthetic Robotics Workshop**.

Learners trace a single user click across all 10 execution steps:
1. **Load Page** (`FRONTEND`) — Cached DNS reused, HTML parsed to DOM + CSSOM, `0` API calls.
2. **Local UI Toggle** (`FRONTEND`) — Expanding Room 204 details (`aria-expanded="true"`) stays local (`0` API calls).
3. **Submit & Double-Click Guard** (`FRONTEND`) — Button disables (`Reserving...`) and prepares `Idempotency-Key`.
4. **Network Boundary** (`NETWORK`) — `POST /api/v1/workshops/robotics/reserve` crosses TLS/HTTP.
5. **AuthZ Gate** (`AUTHZ`) — Bearer JWT / session validation and role check.
6. **Database ACID Commit** (`DATABASE`) — SQLite `BEGIN IMMEDIATE` transaction with `WHERE seats_left >= 1` guard.
7. **HTTP Response** (`NETWORK`) — `201 Created` JSON payload with reservation confirmation and `X-Request-Id`.
8. **UI Repaint** (`FRONTEND`) — Optimistic/confirmed DOM update showing `Seat reserved` and `0 seats left`.
9. **Failure & Replay Recovery** (`VERIFY`) — Duplicate `Idempotency-Key` safely replays without double-booking.
10. **Test Assertions** (`VERIFY`) — Arrange–Act–Assert verification in Testing Universe.

---

## Visual Tour & Screenshots

All screenshots below were captured at `1440×900` (`2x` device scale factor, plus `390×844` mobile) from the live Fullstack Universe application.

### 1. Home, Robotics Trace, Directory & Mobile

| Home & Robotics Workshop Overview (`/`) | Step 8: UI Repaint Trace State (`/`) |
| :---: | :---: |
| ![Home Robotics Workshop](docs/screenshots/01-home-robotics-workshop.png) | ![Home Trace Step 8 UI Repaint](docs/screenshots/02-home-trace-step8-repaint.png) |

| Platform Directory Dialog (`#platform-directory`) | Mobile Responsive Layout (`390×844`, zero overflow) |
| :---: | :---: |
| ![Platform Directory Modal](docs/screenshots/32-directory-modal.png) | ![Mobile Responsive View](docs/screenshots/33-mobile-responsive.png) |

---

### 2. Learning Paths, Roadmap & Curriculum

| Frontend Path · 12 Tracks / 120 Modules (`/frontend`) | Backend Path · 12 Tracks / 120 Modules (`/backend`) |
| :---: | :---: |
| ![Frontend Path](docs/screenshots/03-frontend-path.png) | ![Backend Path](docs/screenshots/04-backend-path.png) |

| Full-Stack Integrated Lab (`/fullstack`) | 24-Track Progression Roadmap (`/roadmap`) |
| :---: | :---: |
| ![Full-Stack Integrated Lab](docs/screenshots/05-fullstack-lab.png) | ![24-Track Roadmap](docs/screenshots/06-roadmap.png) |

| All 240 Modules Catalog (`/modules`) | Module Detail & 2.5D Lesson (`/modules/introduction-to-apis`) |
| :---: | :---: |
| ![All 240 Modules Catalog](docs/screenshots/07-modules-catalog.png) | ![Module Detail View](docs/screenshots/08-module-detail.png) |

---

### 3. 2.5D Isometric Engine & Architecture Explorer

| Visual Lab · 37 Isometric Scene Families (`/visual-lab`) | 2.5D Architecture World · 7-Layer Zoom (`/2.5d-world`) |
| :---: | :---: |
| ![Visual Lab 37 Scene Families](docs/screenshots/09-visual-lab.png) | ![2.5D Architecture World](docs/screenshots/10-25d-world.png) |

| Architecture Builder (`/architecture-builder`) | Architecture Explorer · Style Comparison (`/architecture-explorer`) |
| :---: | :---: |
| ![Architecture Builder](docs/screenshots/11-architecture-builder.png) | ![Architecture Explorer](docs/screenshots/12-architecture-explorer.png) |

---

### 4. Interactive Frontend, Backend, Testing & Security Labs

| API Playground (`/playground`) | Frontend Interactive Labs (`/labs/frontend`) |
| :---: | :---: |
| ![API Playground](docs/screenshots/13-api-playground.png) | ![Frontend Interactive Labs](docs/screenshots/14-frontend-labs.png) |

| Backend Interactive Labs (`/labs/backend`) | Testing Universe · Arrange–Act–Assert (`/labs/testing`) |
| :---: | :---: |
| ![Backend Interactive Labs](docs/screenshots/15-backend-labs.png) | ![Testing Universe](docs/screenshots/16-testing-universe.png) |

| Security & OWASP Lab (`/labs/security`) | Database Explorer · SQLite Diffs (`/database-explorer`) |
| :---: | :---: |
| ![Security and OWASP Lab](docs/screenshots/17-security-owasp-lab.png) | ![Database Explorer](docs/screenshots/18-database-explorer.png) |

| Controlled Coding Lab (`/coding-lab`) | Command Lab · Safe cURL (`/command-lab`) |
| :---: | :---: |
| ![Controlled Coding Lab](docs/screenshots/19-coding-lab.png) | ![Command Lab](docs/screenshots/20-command-lab.png) |

| Debugging Lab (`/debugging`) |
| :---: |
| ![Debugging Lab](docs/screenshots/21-debugging-lab.png) |

---

### 5. Protocol & Observability Labs

| GraphQL Lab (`/labs/graphql`) | WebSocket Lab (`/labs/websocket`) |
| :---: | :---: |
| ![GraphQL Lab](docs/screenshots/22-protocol-labs-graphql.png) | ![WebSocket Lab](docs/screenshots/23-protocol-labs-websocket.png) |

| Auth & Session Lab (`/labs/auth`) | Monitoring & Metrics Lab (`/labs/monitoring`) |
| :---: | :---: |
| ![Auth and Session Lab](docs/screenshots/24-protocol-labs-auth.png) | ![Monitoring and Metrics Lab](docs/screenshots/25-monitoring-lab.png) |

---

### 6. Capstones, Progress, Reference & Credits

| 24 Track Capstones (`/projects`) | Learner Progress Dashboard (`/progress`) |
| :---: | :---: |
| ![24 Track Capstones](docs/screenshots/26-capstones-projects.png) | ![Learner Progress Dashboard](docs/screenshots/27-progress-dashboard.png) |

| Interview Prep · 240 Questions (`/interview-prep`) | Engineering Encyclopedia (`/encyclopedia`) |
| :---: | :---: |
| ![Interview Prep](docs/screenshots/28-interview-prep.png) | ![Encyclopedia](docs/screenshots/29-encyclopedia-glossary.png) |

| Docs & API Contracts (`/docs`) | Credits & Attribution (`/credits`) |
| :---: | :---: |
| ![Docs and Contracts](docs/screenshots/30-docs-contracts.png) | ![Credits and Attribution](docs/screenshots/31-credits-page.png) |

---

## Monorepo Architecture

```text
Frontend & Backend/
├── apps/
│   ├── web/                       # @api-universe/web — Next.js 15 App Router + React 19 UI
│   │   └── src/
│   │       ├── app/               # 35+ App Router pages, labs, /api/[...slug] fallback, /graphql
│   │       ├── components/        # AppShell, WorkshopFullstackShowcase, isometric/*, Lab views
│   │       └── lib/               # apiClient.ts, directory.ts, storage.ts
│   └── api/                       # @api-universe/api — Node.js >=22 + Express + node:sqlite + ws
│       └── src/
│           ├── server.ts          # HTTP + WebSocket (/ws) server bootstrap
│           ├── app.ts             # 66 REST/GraphQL/gRPC/SOAP/JSON-RPC/SSE routes
│           ├── db.ts              # node:sqlite schema (14+ tables), FK PRAGMAs, synthetic seeds
│           ├── security.ts        # scryptSync, HS256 JWT, webhook HMAC, SSRF allowlist, RFC 9457
│           └── api.test.ts        # Backend integration & security test suite
├── packages/
│   ├── curriculum/                # @api-universe/curriculum — 24 tracks, 240 modules, 480 exercises
│   └── design-tokens/             # @api-universe/design-tokens — Warm-paper CSS tokens & theme
├── tests/
│   ├── layoutValidator.test.mjs   # 2.5D isometric collision & clearance unit tests
│   └── e2e.spec.mjs               # Playwright E2E regression suite
├── docs/
│   └── screenshots/               # 33 high-DPI application screenshots
├── DESIGN.md                      # Visual language, token contract & 2.5D engine rules
├── SECURITY.md                    # Security boundaries & defensive controls
└── vercel.json                    # Vercel Next.js monorepo build configuration
```

---

## Curriculum Breakdown (24 Tracks / 240 Modules)

### Frontend Path (`F01`–`F12` · 120 Modules)

| Code | Difficulty | Track Title | Capstone Outcome |
| :--- | :--- | :--- | :--- |
| `F01` | Beginner | Frontend foundations | Build a semantic, responsive personal dashboard. |
| `F02` | Beginner | CSS and responsive design | Build a mobile-first product catalog with a tokenized theme. |
| `F03` | Beginner | JavaScript essentials | Create an interactive calculator and data-filter view. |
| `F04` | Developer | Browser runtime and network | Build a request timeline and rendering diagnostic. |
| `F05` | Developer | TypeScript and frontend architecture | Build a typed product editor with validated data boundaries. |
| `F06` | Developer | React fundamentals | Build a component-based shopping cart. |
| `F07` | Architect | Advanced React and state | Build a resilient query-driven dashboard. |
| `F08` | Architect | Routing, rendering and frameworks | Build a multi-route app with appropriate rendering strategies. |
| `F09` | Developer | Forms, APIs and real-time UI | Build a synthetic order dashboard with resilient network states. |
| `F10` | Developer | Accessibility and design systems | Build a documented, keyboard-operable UI library. |
| `F11` | Developer | Frontend testing and debugging | Create a tested UI feature and regression evidence. |
| `F12` | Architect | Frontend production engineering | Deliver an accessible, tested, deployed frontend capstone. |

### Backend Path (`B01`–`B12` · 120 Modules)

| Code | Difficulty | Track Title | Capstone Outcome |
| :--- | :--- | :--- | :--- |
| `B01` | Beginner | Internet and API foundations | Build a deterministic browser-to-service network simulator. |
| `B02` | Beginner | REST API engineering | Build versioned product CRUD with a documented contract. |
| `B03` | Developer | Backend runtime and architecture | Build a layered service with controlled middleware. |
| `B04` | Developer | Database foundations | Create relational persistence for a synthetic store. |
| `B05` | Developer | Identity and authorization | Implement an isolated role-aware demo with safe session flows. |
| `B06` | Developer | API reliability and advanced REST | Build resilient order processing with consistency guarantees. |
| `B07` | Architect | API protocols and documentation | Build and document a multi-protocol inventory service. |
| `B08` | Architect | Events, queues and real-time systems | Build a synthetic event-driven notification service. |
| `B09` | Architect | Distributed systems and system design | Build a visual multi-service architecture with trade-offs. |
| `B10` | Developer | Backend testing and security verification | Deliver a tested service with defensive control evidence. |
| `B11` | Architect | Production backend and observability | Deploy an observable service with recovery and release controls. |
| `B12` | Architect | Industry APIs and backend mastery | Deliver a synthetic integration project with contracts and threat model. |

---

## 2.5D Isometric Visualization Engine

Located in `apps/web/src/components/isometric/`:

- **Isometric Projection (`projection.ts`)**: Deterministic `30°` isometric projection with `UNIT_SCALE = 56`.
- **Collision-Free Layout (`DiagramLayoutEngine.ts`)**:
  - `computeNodeScreenBounds` measures complete node footprints (label, sublabel, active diamond, `topPill`, and `utilizationPct`).
  - `resolveExistingCollisions` iteratively separates overlapping nodes to maintain `>= 28px–30px` clearance.
  - 14-lane edge caption placement with leader lines prevents text collisions.
- **37 Scene Families (`packages/curriculum/src/types.ts`)**:
  - **17 API / Distributed Systems**: `network-topology`, `client-server`, `http-lifecycle`, `sequence-diagram`, `auth-flow`, `database-transaction`, `api-gateway`, `load-balancing`, `distributed-tracing`, `message-queue`, `graphql-resolver`, `grpc-streaming`, `websocket-connection`, `cache-behavior`, `retry-timeout`, `microservices`, `deployment-pipeline`.
  - **12 Frontend**: `html-dom`, `css-cascade`, `box-model`, `flex-grid`, `browser-render`, `event-propagation`, `js-runtime`, `react-render`, `hydration`, `state-flow`, `frontend-fetch`, `accessibility-tree`.
  - **8 Testing & Security**: `unit-test`, `integration-test`, `contract-test`, `e2e-test`, `visual-regression`, `load-test`, `security-control`, `ci-pipeline`.
- **Accessible Fallback**: Every 2.5D scene pairs with a linear step trace, keyboard controls, `0.5x` / `1x` / `2x` playback speed, and `prefers-reduced-motion` support.

---

## Backend API & Protocol Surface

The standalone Express + `node:sqlite` + `ws` backend (`apps/api`) exposes **66 HTTP routes** plus a WebSocket channel (`/ws`). When deployed serverlessly without the standalone API, `apps/web/src/app/api/[...slug]/route.ts` provides a safe Next.js fallback.

- **Health, Readiness & Specs**: `GET /api/health`, `GET /api/ready`, `GET /api/openapi.json` (OpenAPI 3.1.0), `GET /api/asyncapi.json` (AsyncAPI 3.0.0), `GET /.well-known/openid-configuration` (OIDC Discovery)
- **Robotics Workshop Flagship**: `GET /api/v1/workshops/robotics`, `POST /api/v1/workshops/robotics/reserve`, `POST /api/v1/workshops/robotics/reset`
- **REST v1 & Legacy v0**: `/api/v1/products` (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `bulk`, `export/ndjson`), `/api/v1/orders`, `/api/v1/students`, `/api/v1/courses`, `/api/v1/books`, `/api/v0/products-legacy`
- **Auth & RBAC**: `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/oauth/demo`, `GET /api/v1/users/me`, `GET /api/v1/admin/audit`
- **Multi-Protocol**:
  - **GraphQL**: `POST /graphql`
  - **gRPC / Connect**: `GET /api/grpc/proto`, `POST /api/grpc/inventory.InventoryService/GetStock`, `GET /api/grpc/inventory.InventoryService/WatchStock`
  - **SOAP / XML**: `GET|POST /api/v1/soap`
  - **JSON-RPC**: `POST /api/v1/rpc`
  - **Real-Time & Events**: `WS /ws`, `GET /api/v1/sse/stream`, `GET /api/v1/notifications/long-poll`, `POST /api/v1/webhooks/dispatch`, `POST /api/v1/webhooks/verify`
- **Sandboxed Labs & Observability**: `/api/v1/playground/execute`, `/api/v1/lab/evaluate`, `/api/v1/monitoring/metrics`, `/api/v1/architecture/compare`, `/api/v1/architecture/topology`

---

## Security & Persistence Guarantees

As documented in [SECURITY.md](SECURITY.md):

1. **No Arbitrary Code Execution**: `node:vm` is never used as a security boundary. `/api/v1/lab/execute` returns `403 Forbidden`; `/api/v1/lab/evaluate` evaluates predefined safe exercises only.
2. **No Open Outbound Proxy (SSRF Protection)**: `/api/v1/playground/execute` restricts destinations to approved internal sandbox routes (`403 Forbidden` otherwise).
3. **Authentication & RBAC**: Salted `scryptSync` password hashing, HMAC-SHA256 JWTs verified with `crypto.timingSafeEqual`, SHA-256 hashed refresh tokens with rotation & family revocation, and explicit RBAC (`401`/`403`).
4. **Atomic SQLite Persistence**: `node:sqlite` with `PRAGMA foreign_keys = ON`, `BEGIN IMMEDIATE` transactions, `Idempotency-Key` replay protection, and `WHERE seats_left >= 1` / `WHERE stock >= ?` guards.
5. **Rate Limiting & Error Contracts**: Token-bucket rate limiter (`X-RateLimit-Remaining`, `429 Too Many Requests` with `Retry-After`) and RFC 9457 Problem Details responses.
6. **Synthetic Data Only**: All workshops, students, products, orders, and payment fixtures are synthetic non-personal data.

---

## Design System & Accessibility

As documented in [DESIGN.md](DESIGN.md) and `packages/design-tokens/src/tokens.css`:

- **Warm-Paper Editorial Palette**: `#F7EFE4` primary canvas, `#1D1B18` primary ink, semantic surfaces for positive (`#CFE3B2`), warning (`#F8D5CF`), database (`#E7DDF5`), processing (`#F6E6C9`), and success (`#DFF0DE`).
- **Typography**: `Times New Roman` editorial headings paired with `JetBrains Mono` technical labels.
- **Accessibility**: `16px` body target, `44px` preferred touch targets (`--space-touch`), `#254E79` focus-visible rings, zero horizontal overflow at `390px` mobile width, and user-configurable depth/contrast/reduced-motion settings (`/settings`).

---

## Quickstart & Local Development

### Prerequisites

- **Node.js** `>= 22.0.0` (required for built-in `node:sqlite`)
- **npm** (workspaces enabled)

### Setup & Run

```bash
# 1. Install workspace dependencies
npm install

# 2. (Optional) Configure environment variables
cp .env.example .env.local

# 3. Typecheck all workspaces
npm run typecheck

# 4. Run unit & API integration tests
npm test

# 5. Build all packages and apps
npm run build

# 6. Start both API (port 4000) and Web (port 3000) in development mode
npm run dev
```

### Environment Variables (`.env.example`)

```dotenv
PORT=4000
NODE_ENV=development
JWT_SECRET=replace-with-32-char-random-secret
WEBHOOK_SECRET=replace-with-webhook-signing-secret
NEXT_PUBLIC_API_URL=http://localhost:4000
```

---

## Testing & Verification

| Command | Scope |
| :--- | :--- |
| `npm run typecheck` | TypeScript `--noEmit` across `design-tokens`, `curriculum`, `api`, and `web` |
| `npm test` | Curriculum manifest tests, Express + SQLite API tests, and `tests/layoutValidator.test.mjs` |
| `npm run test:e2e` | Playwright end-to-end regression suite (`tests/e2e.spec.mjs`) |

---

## Deployment (Vercel)

`vercel.json` builds the design tokens, curriculum package, and Next.js web app (`apps/web/.next`):

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "nextjs",
  "installCommand": "npm install",
  "buildCommand": "npm --workspace=@api-universe/design-tokens run build && npm --workspace=@api-universe/curriculum run build && npm --workspace=@api-universe/web run build",
  "outputDirectory": "apps/web/.next"
}
```

---

## Credits, Attribution & References

### Creator & Maintainer

- **Author**: **@the.suryaptraa** — Creator & maintainer of **Fullstack Universe** (24 tracks, 240 modules, 480 graded exercises, 24 capstones, 37 isometric 2.5D scene families, and the Robotics Workshop interactive trace).
- **In-App Attribution Route**: [`/credits`](apps/web/src/app/credits/page.tsx)

### Interaction & Visual Design Inspiration

- **Designed to Scale**: Interactive lesson pacing, step-by-step trace walkthroughs, and warm-paper editorial textbook aesthetics inspired by [Designed to Scale](https://designed-to-scale.vercel.app/) by **Dilum Sanjaya** (`@DilumSanjaya`).
- All written curriculum copy, 2.5D isometric SVG illustrations (`DiagramLayoutEngine.ts` / `IsometricIcons.tsx`), Robotics Workshop scenarios, backend fixtures, and UI code in Fullstack Universe are original.

### Technology Stack & Standards References

- **Frontend Framework**: [Next.js 15](https://nextjs.org/) (App Router), [React 19](https://react.dev/), [Lucide Icons](https://lucide.dev/)
- **Backend & Persistence**: [Node.js >=22](https://nodejs.org/) (`node:sqlite`, `node:crypto`), [Express](https://expressjs.com/), [ws (WebSocket)](https://github.com/websockets/ws)
- **Language & Testing**: [TypeScript 5.7](https://www.typescriptlang.org/), [Playwright](https://playwright.dev/), Node.js built-in test runner (`node:test`)
- **Specifications & Security Standards**:
  - [OpenAPI Specification 3.1.0](https://spec.openapis.org/oas/v3.1.0) (`/api/openapi.json`)
  - [AsyncAPI Specification 3.0.0](https://www.asyncapi.com/docs/reference/specification/v3.0.0) (`/api/asyncapi.json`)
  - [RFC 9457 — Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457)
  - [RFC 6455 — The WebSocket Protocol](https://www.rfc-editor.org/rfc/rfc6455)
  - [OpenID Connect Discovery 1.0](https://openid.net/specs/openid-connect-discovery-1_0.html) (`/.well-known/openid-configuration`)
  - [OWASP Top 10 & API Security Top 10](https://owasp.org/) (referenced in `/labs/security` and [SECURITY.md](SECURITY.md))
