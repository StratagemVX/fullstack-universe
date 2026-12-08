# Fullstack Universe — Zero-to-Production Interactive Frontend & Backend Engineering Laboratory

**Author:** `@the.suryaptraa` · **Repository:** https://github.com/StratagemVX/fullstack-universe.git · **Live Production Deployment:** https://fullstack-universe.vercel.app

Fullstack Universe is an interactive computer science textbook and live full-stack engineering workbench built for learning how modern web applications, APIs, databases, and distributed systems actually work—from a single click in the browser (`DOM` & `CSSOM` → `fetch`) across AuthN/AuthZ gates, `node:sqlite` `BEGIN IMMEDIATE` transactions, `Idempotency-Key` replay, GraphQL field resolution, gRPC/Connect, WebSockets (RFC 6455), OWASP trust boundaries, and Arrange–Act–Assert test verification.

---

## Visual Tour & Screenshots

### 1. Guided Robotics Workshop Trace (`/`) — *1 Seat Left*

The homepage opens with the flagship **Robotics Workshop Reservation** interactive 10-step trace (`FRONTEND` → `NETWORK` → `AUTHZ` → `DATABASE` → `VERIFY`), pairing a deterministic 2.5D isometric SVG stage with live browser preview, step-by-step explanations, and real API assertions.

| Home & Robotics Workshop (`/`) | Step 8 · UI Repaint (`Seat reserved`) |
| :---: | :---: |
| ![Home Robotics Workshop](docs/screenshots/01-home-robotics-workshop.png) | ![Step 8 UI Repaint](docs/screenshots/02-home-trace-step8-repaint.png) |

| Platform Directory Dialog (`#platform-directory`) | Mobile Responsive (`390px` · Zero Overflow) |
| :---: | :---: |
| ![Platform Directory Dialog](docs/screenshots/32-directory-modal.png) | ![Mobile 390px](docs/screenshots/33-mobile-responsive.png) |

### 2. Visual Lab (37 Scene Families), 2.5D World (7 Layers) & Architecture

| Visual Lab · 37 Scene Families (`/visual-lab`) | 2.5D Architecture World · 7 Layers (`/2.5d-world`) |
| :---: | :---: |
| ![Visual Lab](docs/screenshots/09-visual-lab.png) | ![2.5D World](docs/screenshots/10-25d-world.png) |

| Architecture Builder (`/architecture-builder`) | Architecture Explorer (`/architecture-explorer`) |
| :---: | :---: |
| ![Architecture Builder](docs/screenshots/11-architecture-builder.png) | ![Architecture Explorer](docs/screenshots/12-architecture-explorer.png) |

### 3. Frontend (`F01`–`F12`), Backend (`B01`–`B12`) & Full-Stack Curriculum

| Frontend Path · 120 Modules (`/frontend`) | Backend Path · 120 Modules (`/backend`) |
| :---: | :---: |
| ![Frontend Path](docs/screenshots/03-frontend-path.png) | ![Backend Path](docs/screenshots/04-backend-path.png) |

| Full-Stack Integrated Lab (`/fullstack`) | 24-Track Roadmap (`/roadmap`) |
| :---: | :---: |
| ![Full-Stack Lab](docs/screenshots/05-fullstack-lab.png) | ![24-Track Roadmap](docs/screenshots/06-roadmap.png) |

| All 240 Modules Catalog (`/modules`) | Module Detail (`/modules/introduction-to-apis`) |
| :---: | :---: |
| ![All 240 Modules](docs/screenshots/07-modules-catalog.png) | ![Module Detail](docs/screenshots/08-module-detail.png) |

### 4. Interactive Engineering, Testing & Security Labs

| API Playground (`/playground`) | Frontend Interactive Labs (`/labs/frontend`) | Backend Interactive Labs (`/labs/backend`) |
| :---: | :---: | :---: |
| ![API Playground](docs/screenshots/13-api-playground.png) | ![Frontend Labs](docs/screenshots/14-frontend-labs.png) | ![Backend Labs](docs/screenshots/15-backend-labs.png) |

| Testing Universe (`/labs/testing`) | Security & OWASP Lab (`/labs/security`) | Database Explorer (`/database-explorer`) |
| :---: | :---: | :---: |
| ![Testing Universe](docs/screenshots/16-testing-universe.png) | ![Security OWASP Lab](docs/screenshots/17-security-owasp-lab.png) | ![Database Explorer](docs/screenshots/18-database-explorer.png) |

| Coding Lab (`/coding-lab`) | Command Lab (`/command-lab`) | Debugging Lab (`/debugging`) |
| :---: | :---: | :---: |
| ![Coding Lab](docs/screenshots/19-coding-lab.png) | ![Command Lab](docs/screenshots/20-command-lab.png) | ![Debugging Lab](docs/screenshots/21-debugging-lab.png) |

### 5. Protocol, Auth, Monitoring, Capstones & Reference

| GraphQL Lab (`/labs/graphql`) | WebSocket Lab (`/labs/websocket`) | Auth & Session Lab (`/labs/auth`) | Monitoring Lab (`/labs/monitoring`) |
| :---: | :---: | :---: | :---: |
| ![GraphQL Lab](docs/screenshots/22-protocol-labs-graphql.png) | ![WebSocket Lab](docs/screenshots/23-protocol-labs-websocket.png) | ![Auth Lab](docs/screenshots/24-protocol-labs-auth.png) | ![Monitoring Lab](docs/screenshots/25-monitoring-lab.png) |

| 24 Track Capstones (`/projects`) | Progress (`/progress`) | Interview Prep (`/interview-prep`) | Encyclopedia (`/encyclopedia`) |
| :---: | :---: | :---: | :---: |
| ![Track Capstones](docs/screenshots/26-capstones-projects.png) | ![Progress](docs/screenshots/27-progress-dashboard.png) | ![Interview Prep](docs/screenshots/28-interview-prep.png) | ![Encyclopedia](docs/screenshots/29-encyclopedia-glossary.png) |

| Docs & Contracts (`/docs`) | Credits & Attribution (`/credits`) |
| :---: | :---: |
| ![Docs & Contracts](docs/screenshots/30-docs-contracts.png) | ![Credits](docs/screenshots/31-credits-page.png) |

---

## Ten-State Robotics Workshop Model & Scenario Arithmetic

All HUD readouts (`Phase`, `Workshop API Requests`, `Seats Left`), browser screen previews, and isometric node states in `WorkshopFullstackShowcase.tsx` are computed from one unified 10-step scenario state:

| Step | Label | Phase | What Happens | API Reqs | Seats Left |
| :--- | :--- | :--- | :--- | :---: | :---: |
| `1` | `Load page` | `FRONTEND` | Cached DNS reused; HTML → DOM + CSSOM → Paint displays `"Robotics workshop · 1 seat left"` | `0` | `1` |
| `2` | `Local UI` | `FRONTEND` | Room 204 details toggled open locally (`aria-expanded="true"`); no network I/O | `0` | `1` |
| `3` | `Submit` | `FRONTEND` | Button disables (`Reserving...`) to prevent double-submit; `Idempotency-Key: ws-reserve-001` prepared | `1` | `1` |
| `4` | `POST /reserve` | `NETWORK` | `POST /api/v1/workshops/robotics/reserve` crosses the browser-to-API boundary over HTTP | `1` | `1` |
| `5` | `AuthZ Gate` | `AUTHZ` | Bearer JWT / session identity verified and role authorization checked before touching DB | `1` | `1` |
| `6` | `DB Commit` | `DATABASE` | SQLite `BEGIN IMMEDIATE` transaction executes `WHERE seats_left >= 1` (`1 → 0`) | `1` | `0` |
| `7` | `201 Created` | `NETWORK` | API returns `201 Created` JSON payload with reservation ID and `X-Request-Id` | `1` | `0` |
| `8` | `UI Repaint` | `FRONTEND` | Browser repaints card to `"Seat reserved"` and updates remaining count to `0 seats left` | `1` | `0` |
| `9` | `Conflict 409` | `DATABASE` | Competing second request hits `seats_left = 0` (`409 Conflict`) or unauthenticated gate (`401`) | `2` | `0` |
| `10` | `Prove it` | `VERIFY` | Retrying with the same `Idempotency-Key` replays safely; Arrange–Act–Assert suite verifies contract | `2` | `0` |

---

## Complete 24-Track Curriculum (240 Modules · 480 Exercises · 24 Capstones)

All counts, routes, and exercises are driven by `CURRICULUM_MANIFEST` (`packages/curriculum/src/index.ts`, v`2.0.0`):

### Frontend Path (`F01`–`F12` · 120 Modules)

| Track | Difficulty | Title | Capstone Outcome |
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

| Track | Difficulty | Title | Capstone Outcome |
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

## Platform Directory (35 Routes)

| Group | Routes & Descriptions |
| :--- | :--- |
| **Learning Paths (7)** | `/` (Home · Robotics Workshop), `/frontend` (`F01`–`F12`, 120 modules + `/frontend/[slug]`), `/backend` (`B01`–`B12`, 120 modules + `/backend/[slug]`), `/fullstack` (Full-Stack Integrated Lab), `/roadmap` (24-Track Roadmap), `/modules` (All 240 Modules + `/modules/[slug]`), `/rest-mastery` (HTTP semantics, ETags, idempotency, RFC 9457) |
| **Practice & Labs (18)** | `/playground` (Typed API Playground), `/visual-lab` (37 Isometric 2.5D Scene Families), `/2.5d-world` (7-Layer Semantic Zoom Explorer; `/3d-world` redirects here), `/labs/frontend` (DOM, Box Model, Flexbox/Grid, Event Loop), `/labs/backend` (Routing, SQL Transactions, Cache, Queues), `/labs/testing` (Testing Universe · Arrange–Act–Assert), `/labs/security` (Security & OWASP 6-Frame Lab), `/database-explorer` (Live SQLite Tables & Diffs), `/coding-lab` (Controlled Exercise Evaluator), `/command-lab` (Safe cURL & CLI Simulator), `/architecture-builder` (Topology Composer), `/debugging` (Symptom → Trace → Fix → Test), `/architecture-explorer` (REST vs GraphQL vs gRPC vs Event-Driven), `/labs/graphql` (GraphQL Lab), `/labs/grpc` (gRPC & Connect Lab), `/labs/websocket` (RFC 6455 WebSocket Lab), `/labs/webhooks` (HMAC-SHA256 Webhooks Lab), `/labs/auth` (Auth & Session Lab), `/labs/monitoring` (Monitoring & Metrics Lab) |
| **Projects & Progress (4)** | `/projects` (24 Track Capstones + `/projects/[id]`), `/progress` (Verified Mastery Dashboard), `/bookmarks` (Saved Lessons), `/notes` (Study Notes with JSON Export) |
| **Reference & Credits (6)** | `/encyclopedia` (6 Engineering Guides), `/glossary` (8 Beginner-Friendly Terms), `/interview-prep` (240 Explain → Debug → Design Questions), `/docs` (OpenAPI, AsyncAPI & Capability Matrix), `/settings` (Depth Mode, Reduced Motion, Contrast), `/credits` (Creator & Attribution) |

---

## Backend API Endpoints (66 Routes + WebSocket)

- **Health, Readiness & Specs**: `GET /`, `GET /api/health`, `GET /api/ready`, `GET /api/openapi.json` (OpenAPI 3.1.0), `GET /api/asyncapi.json` (AsyncAPI 3.0.0), `GET /.well-known/openid-configuration` (OIDC Discovery)
- **Robotics Workshop Flagship**: `GET /api/v1/workshops/robotics`, `POST /api/v1/workshops/robotics/reserve` (atomic SQLite + `Idempotency-Key`), `POST /api/v1/workshops/robotics/reset`
- **REST & Transactions**: `GET/POST /api/v1/products`, `GET/PUT/PATCH/DELETE /api/v1/products/:id` (with `ETag` / `If-Match`), `POST /api/v1/products/bulk`, `GET /api/v1/products/export/ndjson`, `GET /api/v0/products-legacy`, `GET/POST /api/v1/orders`, `GET/POST /api/v1/students`, `GET /api/v1/courses`, `GET /api/v1/books`, `GET/POST /api/v1/sandbox/state|reset`
- **Auth & Security**: `POST /api/v1/auth/login` (`scryptSync` + HS256 JWT), `POST /api/v1/auth/refresh` (SHA-256 rotation & family revocation), `POST /api/v1/auth/logout`, `GET /api/v1/auth/oauth/demo`, `GET /api/v1/users/me`, `GET /api/v1/admin/audit` (RBAC `401`/`403`)
- **Protocols & Real-Time**: `POST /graphql`, `GET /api/grpc/proto`, `POST /api/grpc/inventory.InventoryService/GetStock`, `GET /api/grpc/inventory.InventoryService/WatchStock`, `GET/POST /api/v1/soap`, `POST /api/v1/rpc`, `GET /api/v1/sse/stream`, `WS /ws`, `POST /api/v1/webhooks/dispatch`, `POST /api/v1/webhooks/verify`, `GET /api/v1/monitoring/metrics`, `GET /api/v1/architecture/compare`
- **Controlled Sandboxes**: `POST /api/v1/playground/execute` (allowlisted internal sandbox only), `POST /api/v1/lab/evaluate` (predefined safe exercises; `/api/v1/lab/execute` returns `403 Forbidden`)

---

## Repository Structure

```text
.
├── apps/
│   ├── api/                       # Express + node:sqlite + ws standalone backend (port 4000)
│   └── web/                       # Next.js 15 App Router frontend + /api/[...slug] & /graphql routes (port 3000)
├── packages/
│   ├── curriculum/                # 24 tracks, 240 modules, 480 exercises, 24 capstones, encyclopedia & glossary
│   └── design-tokens/             # Warm-paper (#F7EFE4) semantic color, typography, spacing & shadow tokens
├── tests/
│   ├── layoutValidator.test.mjs   # Isometric geometry & >=28px collision-free layout validation
│   └── e2e.spec.mjs               # Playwright E2E, directory dialog, Visual Lab & 390px responsive suite
├── docs/
│   └── screenshots/               # 33 Playwright-captured high-DPI screenshots across desktop & mobile
├── DESIGN.md                      # Visual language, token contract & 2.5D engine rules
├── SECURITY.md                    # Security boundaries, auth, SSRF allowlist & atomic persistence rules
├── vercel.json                    # Vercel monorepo Next.js build configuration
└── package.json                   # npm workspaces root
```

---

## Quick Start & Verification

### Prerequisites

- **Node.js** `>= 22.0.0` (required for built-in `node:sqlite`)
- **npm** `>= 10`

### Local Development

```bash
npm install
npm run typecheck
npm run build
npm test
npm run dev
```

- **Frontend (`apps/web`)**: `http://localhost:3000`
- **Standalone Backend (`apps/api`)**: `http://localhost:4000` (`ws://localhost:4000/ws`)

### Verification Suites

```bash
# 1. Workspace TypeScript check across all 4 packages
npm run typecheck

# 2. Curriculum manifest, Express + SQLite API tests, and 2.5D layout validator
npm test

# 3. Playwright E2E & responsive regression suite
npm run build
npm run test:e2e
```

**Serverless vs. Persistent Hosting:** On Vercel serverless deployments, REST, GraphQL, Connect-JSON, SSE (`/api/v1/sse/stream`), and OpenAPI endpoints run via same-origin Next.js route handlers (`apps/web/src/app/api/[...slug]/route.ts`). Full persistent RFC 6455 `/ws` WebSocket upgrades and `node:sqlite` file persistence run on the standalone `apps/api` server (port `4000`).

---

## Credits, References & Standards Acknowledgements

- **Creator & Maintainer**: `@the.suryaptraa` ([`/credits`](apps/web/src/app/credits/page.tsx))
- **Designed to Scale** (`https://designed-to-scale.vercel.app/`, by `@DilumSanjaya`): Primary pedagogical and visual design inspiration for step-driven isometric architectural storytelling, warm-paper editorial textbook aesthetic (`#F7EFE4` / `#1D1B18`), progressive topology expansion, and interactive trace walkthroughs. All copy, 2.5D SVG illustrations (`DiagramLayoutEngine.ts` / `IsometricIcons.tsx`), Robotics Workshop scenarios, and application source code in Fullstack Universe were authored independently.
- **GitHub Universe** (`https://github-universe-omega.vercel.app/`): Reference inspiration for structured multi-module technical curriculum organization and interactive engineering lab workflows.
- **Protocol & Engineering Standards**:
  - **IETF RFC 9110** — HTTP Semantics (Safe methods, `ETag` / `If-Match` conditional requests)
  - **IETF RFC 5789** — PATCH Method for HTTP
  - **IETF RFC 6455** — The WebSocket Protocol (Status codes `1000` Normal Closure vs. `1006` Abnormal Closure)
  - **IETF RFC 9457** — Problem Details for HTTP APIs
  - **OpenAPI Specification 3.1.0**, **AsyncAPI Specification 3.0.0**, **GraphQL Specification**, **Protocol Buffers / Connect-JSON**, **OAuth 2.0 / PKCE / JWT (RFC 7519)**, **OpenID Connect Discovery 1.0**, and **OWASP API Security Top 10**

---

## Verified Direct Third-Party Dependency Licenses

| Package | Version | License (SPDX) | Role |
| :--- | :--- | :--- | :--- |
| `next` | `15.5.29` | `MIT` | App Router framework & serverless API routes |
| `react` / `react-dom` | `19.3.1` | `MIT` | UI rendering |
| `lucide-react` | `0.475.0` | `ISC` | UI icons |
| `express` | `4.22.3` | `MIT` | Standalone educational API server |
| `cors` | `2.8.6` | `MIT` | CORS middleware |
| `ws` | `8.23.1` | `MIT` | Standalone RFC 6455 WebSocket server |
| `typescript` | `5.9.3` | `Apache-2.0` | Type checking & compilation |
| `tsx` | `4.23.15` | `MIT` | TypeScript dev watch runner for API |
| `concurrently` | `9.2.5` | `MIT` | Concurrent dev server orchestration |
| `@playwright/test` | `1.65.2` | `Apache-2.0` | End-to-end & visual regression testing |
