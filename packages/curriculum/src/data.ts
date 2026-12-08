import { CURRICULUM_MODULES } from './levels.js';
import type {
  ArchitectureLayer,
  CapstoneProject,
  EncyclopediaEntry,
  GlossaryTerm,
  InterviewQuestion,
} from './types.js';

export const CAPSTONE_PROJECTS: CapstoneProject[] = CURRICULUM_MODULES.filter((m) => m.levelId === 12).map(
  (mod, idx) => ({
    id: mod.slug,
    number: idx + 1,
    title: mod.title.replace(/^Capstone \d+:\s*/, ''),
    domain: mod.tags.filter((t) => t !== 'capstone').join(' · ') || 'Platform',
    difficulty: mod.difficulty,
    summary: mod.subtitle,
    architecturePattern: mod.perspectives.architect,
    contracts: [
      `${mod.liveRequest.method} ${mod.liveRequest.path}`,
      'GET /api/openapi.json',
      'RFC 9457 application/problem+json',
    ],
    schemas: ['users', 'orders', 'idempotency_keys', 'audit_logs'],
    rubric: [
      'Contract & Schema Accuracy (OpenAPI / AsyncAPI / Proto)',
      'Security Boundaries (AuthN/AuthZ, SSRF, HMAC, Input Validation)',
      'Concurrency & Resilience (Idempotency-Key, ETag If-Match, Retries)',
      'Observability & Verification (X-Request-Id, Metrics, Integration + E2E tests)',
    ],
  }),
);

export const ENCYCLOPEDIA_ENTRIES: EncyclopediaEntry[] = [
  {
    slug: 'http-semantics-rfc-9110',
    title: 'HTTP Semantics (RFC 9110)',
    category: 'Protocols',
    rfcOrStandard: 'RFC 9110',
    summary: 'Defines HTTP methods, safety, idempotency, status codes, content negotiation, and conditional requests (ETag/If-Match).',
    keyTakeaways: [
      'GET, HEAD, and OPTIONS are safe and idempotent.',
      'PUT and DELETE are idempotent; POST is neither safe nor idempotent without an Idempotency-Key.',
      'Use 412 Precondition Failed when If-Match ETag checks fail.',
    ],
  },
  {
    slug: 'problem-details-rfc-9457',
    title: 'Problem Details for HTTP APIs (RFC 9457)',
    category: 'Error Contracts',
    rfcOrStandard: 'RFC 9457',
    summary: 'Standard machine-readable JSON error envelope (`application/problem+json`) with type, title, status, detail, and instance.',
    keyTakeaways: [
      'Never return 200 OK with `{ ok: false }` for API errors.',
      'Include a stable `type` URI and per-request `instance` correlation ID.',
    ],
  },
  {
    slug: 'websocket-protocol-rfc-6455',
    title: 'WebSocket Protocol (RFC 6455)',
    category: 'Real-Time',
    rfcOrStandard: 'RFC 6455',
    summary: 'Upgrades an HTTP/1.1 connection via `101 Switching Protocols` into a persistent full-duplex framed TCP channel.',
    keyTakeaways: [
      'Close code 1006 indicates an abnormal drop without a close frame (e.g., serverless timeout or proxy reset).',
      'Persistent WebSocket upgrades require a long-lived Node/container host rather than stateless serverless functions.',
    ],
  },
  {
    slug: 'owasp-api-security-top-10',
    title: 'OWASP API Security Top 10',
    category: 'Security',
    rfcOrStandard: 'OWASP API 2023',
    summary: 'Catalogs the highest-impact API vulnerabilities: BOLA (API1), Broken Auth (API2), BFLA (API5), and SSRF (API7).',
    keyTakeaways: [
      'Enforce object ownership and RBAC on every route.',
      'Allowlist outbound proxy hosts to block 169.254.169.254 and RFC1918 SSRF.',
      'Hash refresh tokens with SHA-256 and revoke token families on reuse.',
    ],
  },
  {
    slug: 'oauth2-pkce-and-oidc',
    title: 'OAuth 2.0 + PKCE & OpenID Connect',
    category: 'Identity',
    rfcOrStandard: 'RFC 6749 / RFC 7636',
    summary: 'Delegated authorization with cryptographic proof-of-possession (`code_verifier` / `code_challenge`) plus OIDC identity tokens.',
    keyTakeaways: [
      'Always use PKCE for public and confidential authorization code flows.',
      'Publish discovery metadata at `/.well-known/openid-configuration`.',
    ],
  },
  {
    slug: 'acid-and-optimistic-concurrency',
    title: 'ACID Transactions & Optimistic Concurrency',
    category: 'Persistence',
    rfcOrStandard: 'SQLite / ANSI SQL',
    summary: 'Combines atomic database transactions, foreign keys, conditional updates (`WHERE stock >= ?`), and ETags to prevent double-spends.',
    keyTakeaways: [
      'Pair `Idempotency-Key` replay caches with transactional stock decrements.',
      'Use `PRAGMA foreign_keys = ON` in SQLite to enforce relational integrity.',
    ],
  },
  {
    slug: 'graphql-and-dataloader',
    title: 'GraphQL & DataLoader Batching',
    category: 'Architectural Styles',
    rfcOrStandard: 'GraphQL Spec',
    summary: 'Strongly-typed query language allowing clients to request exact nested fields with root/field aliases and per-request batching.',
    keyTakeaways: [
      'Use request-scoped DataLoaders to collapse N+1 resolver queries.',
      'Enforce query depth and complexity limits at the GraphQL gateway.',
    ],
  },
  {
    slug: 'grpc-protobuf-and-connect',
    title: 'gRPC, Protocol Buffers & Connect RPC',
    category: 'Architectural Styles',
    rfcOrStandard: 'HTTP/2 + Protobuf',
    summary: 'Compact binary RPC over HTTP/2 with unary and streaming methods, plus browser-friendly Connect JSON/Protobuf endpoints.',
    keyTakeaways: [
      'Field numbers in `.proto` files enable backward-compatible schema evolution.',
      'Connect RPC supports both `application/proto` and `application/json` over standard HTTP.',
    ],
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  { term: 'API Gateway', category: 'Architecture', definition: 'Single L7 entry point handling routing, auth, rate limiting, and TLS termination.' },
  { term: 'ACID', category: 'Database', definition: 'Atomicity, Consistency, Isolation, Durability guarantees for database transactions.' },
  { term: 'Backpressure', category: 'Streaming', definition: 'Flow-control signal telling fast producers to slow down when consumers are saturated.' },
  { term: 'BFF (Backend for Frontend)', category: 'Architecture', definition: 'Dedicated aggregation layer tailored to a specific client UI (web, mobile).' },
  { term: 'BOLA', category: 'Security', definition: 'Broken Object Level Authorization (OWASP API1): accessing another user’s resource ID.' },
  { term: 'Circuit Breaker', category: 'Resilience', definition: 'Pattern that trips open on repeated upstream errors to fail fast and allow recovery.' },
  { term: 'CORS', category: 'Browser', definition: 'Cross-Origin Resource Sharing headers controlling which browser origins may read responses.' },
  { term: 'ETag', category: 'HTTP', definition: 'Opaque resource version validator used with If-None-Match (304) and If-Match (412).' },
  { term: 'HMAC-SHA256', category: 'Security', definition: 'Keyed-hash message authentication code used to sign JWTs and webhooks.' },
  { term: 'Idempotency-Key', category: 'HTTP', definition: 'Client-generated unique key ensuring retried POST requests execute at most once.' },
  { term: 'JSON-RPC 2.0', category: 'Protocols', definition: 'Lightweight stateless RPC protocol using JSON `{ jsonrpc, method, params, id }`.' },
  { term: 'MCP (Model Context Protocol)', category: 'AI', definition: 'JSON-RPC-based standard for exposing tools, resources, and prompts to AI agents.' },
  { term: 'PKCE', category: 'Identity', definition: 'Proof Key for Code Exchange preventing authorization code interception attacks.' },
  { term: 'RFC 9457', category: 'HTTP', definition: 'Standard `application/problem+json` error format for HTTP APIs.' },
  { term: 'SSE (Server-Sent Events)', category: 'Real-Time', definition: 'Unidirectional UTF-8 event stream over standard HTTP (`text/event-stream`).' },
  { term: 'SSRF', category: 'Security', definition: 'Server-Side Request Forgery (OWASP API7): tricking a server into fetching internal URLs.' },
];

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = Array.from({ length: 120 }, (_, i) => {
  const mod = CURRICULUM_MODULES[i] ?? CURRICULUM_MODULES[0];
  return {
    id: i + 1,
    level: mod.difficulty,
    topic: mod.levelTitle,
    question: `Q${i + 1}. (${mod.levelTitle}) How would you design, secure, and verify "${mod.title}" in production?`,
    answer: `${mod.perspectives.developer} ${mod.perspectives.architect}`,
    followUp: `What failure mode occurs if ${mod.tags[0] ?? 'this layer'} degrades under 10x traffic, and how do you observe it?`,
  };
});

export const ARCHITECTURE_LAYERS: ArchitectureLayer[] = [
  {
    id: 'layer-1',
    layerNumber: 1,
    name: 'Internet Infrastructure & DNS',
    shortLabel: 'L1: Internet',
    purpose: 'Turns human URLs into reachable IP:Port endpoints.',
    exampleTrace: 'DNS A? api.shop.example -> 203.0.113.7:443',
    failureModes: ['DNS NXDOMAIN', 'Packet loss', 'BGP flap'],
    relatedModuleSlug: 'ip-addresses-ports-dns-urls',
    nodes: [
      { id: 'l1-laptop', label: 'User Laptop', sublabel: 'https://shop.example', icon: 'laptop', wx: -1.8, wy: 0.4, surface: 'positive' },
      { id: 'l1-dns', label: 'DNS Resolver', sublabel: '203.0.113.7', icon: 'dns', wx: 0.6, wy: -1.2, surface: 'supporting' },
      { id: 'l1-router', label: 'Edge Router', sublabel: 'TCP/QUIC', icon: 'router', wx: 1.5, wy: 1.1, surface: 'processing' },
    ],
    edges: [
      { from: 'l1-laptop', to: 'l1-dns', caption: 'DNS Lookup 20ms', kind: 'request' },
      { from: 'l1-laptop', to: 'l1-router', caption: 'TCP + TLS 60ms', kind: 'handshake' },
    ],
  },
  {
    id: 'layer-2',
    layerNumber: 2,
    name: 'Complete Edge & API Gateway',
    shortLabel: 'L2: Complete',
    purpose: 'Terminates TLS, enforces rate limits, and routes traffic to backend services.',
    exampleTrace: 'TLS 1.3 -> Rate Limit (49/50) -> Route /api/v1/*',
    failureModes: ['429 Too Many Requests', '502 Bad Gateway', 'CORS mismatch'],
    relatedModuleSlug: 'api-gateways-and-edge-routing',
    nodes: [
      { id: 'l2-client', label: 'API Client', sublabel: 'Bearer JWT', icon: 'laptop', wx: -1.9, wy: 0.2, surface: 'positive' },
      { id: 'l2-gw', label: 'API Gateway', sublabel: 'Token Bucket', icon: 'gateway', wx: 0.2, wy: -0.3, surface: 'processing', utilizationPct: 24 },
      { id: 'l2-auth', label: 'Auth Service', sublabel: 'HS256 Verify', icon: 'auth', wx: 1.8, wy: 0.9, surface: 'supporting' },
    ],
    edges: [
      { from: 'l2-client', to: 'l2-gw', caption: 'HTTPS GET /api/v1/products', kind: 'request' },
      { from: 'l2-gw', to: 'l2-auth', caption: 'Verify JWT', kind: 'handshake' },
    ],
  },
  {
    id: 'layer-3',
    layerNumber: 3,
    name: 'Service Mesh & Microservices',
    shortLabel: 'L3: Service',
    purpose: 'Coordinates BFF, catalog, orders, and payment services with retries and circuit breakers.',
    exampleTrace: 'BFF -> Catalog (8ms) + Orders (19ms) via mTLS',
    failureModes: ['Cascading timeout', 'Circuit breaker open', 'Version skew'],
    relatedModuleSlug: 'bff-and-api-composition',
    nodes: [
      { id: 'l3-gw', label: 'BFF Gateway', sublabel: '/bff/dashboard', icon: 'gateway', wx: -1.8, wy: 0.2, surface: 'processing' },
      { id: 'l3-svc1', label: 'Catalog Svc', sublabel: 'gRPC/REST', icon: 'server', wx: 0.5, wy: -1.1, surface: 'positive' },
      { id: 'l3-svc2', label: 'Orders Svc', sublabel: 'Idempotent', icon: 'server', wx: 1.4, wy: 1.1, surface: 'supporting' },
    ],
    edges: [
      { from: 'l3-gw', to: 'l3-svc1', caption: 'GetStock()', kind: 'request' },
      { from: 'l3-gw', to: 'l3-svc2', caption: 'CreateOrder()', kind: 'request' },
    ],
  },
  {
    id: 'layer-4',
    layerNumber: 4,
    name: 'Backend Application Runtime',
    shortLabel: 'L4: Backend',
    purpose: 'Executes Express middleware, validation, domain services, and repository queries.',
    exampleTrace: 'Middleware -> Schema Check -> Service -> SQLite',
    failureModes: ['400 Validation Error', 'Event loop stall', '500 Unhandled'],
    relatedModuleSlug: 'layered-backend-architecture',
    nodes: [
      { id: 'l4-mw', label: 'Middleware', sublabel: 'X-Request-Id', icon: 'middleware', wx: -1.8, wy: 0.2, surface: 'processing' },
      { id: 'l4-srv', label: 'Web Server', sublabel: ':4000 API', icon: 'server', wx: 0.2, wy: 0.0, surface: 'positive', utilizationPct: 38 },
      { id: 'l4-db', label: 'Database', sublabel: 'node:sqlite', icon: 'database', wx: 2.0, wy: -0.3, surface: 'database' },
    ],
    edges: [
      { from: 'l4-mw', to: 'l4-srv', caption: 'Validated DTO', kind: 'request' },
      { from: 'l4-srv', to: 'l4-db', caption: '15 ms ACID query', kind: 'request' },
    ],
  },
  {
    id: 'layer-5',
    layerNumber: 5,
    name: 'HTTP & Multi-Protocol Transport',
    shortLabel: 'L5: HTTP',
    purpose: 'Unifies REST, GraphQL, gRPC/Connect, SOAP, JSON-RPC, WebSockets, and SSE.',
    exampleTrace: 'POST /graphql -> Field Resolver -> JSON 200 OK',
    failureModes: ['412 ETag Mismatch', '409 Conflict', 'WS 1006 Drop'],
    relatedModuleSlug: 'choosing-the-right-api-style',
    nodes: [
      { id: 'l5-client', label: 'Client App', sublabel: 'REST / GQL / WS', icon: 'laptop', wx: -1.8, wy: 0.2, surface: 'positive' },
      { id: 'l5-srv', label: 'Protocol Hub', sublabel: 'Multi-Surface', icon: 'server', wx: 0.4, wy: -0.2, surface: 'processing' },
      { id: 'l5-queue', label: 'Event Stream', sublabel: 'SSE / Webhook', icon: 'queue', wx: 1.8, wy: 0.9, surface: 'supporting' },
    ],
    edges: [
      { from: 'l5-client', to: 'l5-srv', caption: 'POST /graphql', kind: 'request' },
      { from: 'l5-srv', to: 'l5-queue', caption: 'HMAC Dispatch', kind: 'response' },
    ],
  },
  {
    id: 'layer-6',
    layerNumber: 6,
    name: 'Persistence, Cache & Consistency',
    shortLabel: 'L6: Database',
    purpose: 'Guarantees ACID durability, foreign keys, idempotency replay, and low-latency caching.',
    exampleTrace: 'BEGIN IMMEDIATE -> WHERE stock >= ? -> COMMIT',
    failureModes: ['409 Insufficient Stock', 'Cache stampede', 'Deadlock'],
    relatedModuleSlug: 'acid-transactions-and-isolation',
    nodes: [
      { id: 'l6-srv', label: 'Order Handler', sublabel: 'Idempotency-Key', icon: 'server', wx: -1.7, wy: 0.3, surface: 'processing' },
      { id: 'l6-cache', label: 'Read Cache', sublabel: 'TTL + ETag', icon: 'cache', wx: 0.2, wy: -1.1, surface: 'positive' },
      { id: 'l6-db', label: 'SQLite ACID', sublabel: 'FKs Enabled', icon: 'database', wx: 1.6, wy: 0.8, surface: 'database' },
    ],
    edges: [
      { from: 'l6-srv', to: 'l6-cache', caption: 'ETag Check', kind: 'handshake' },
      { from: 'l6-srv', to: 'l6-db', caption: 'Atomic Commit', kind: 'request' },
    ],
  },
  {
    id: 'layer-7',
    layerNumber: 7,
    name: 'Internal Server Pipeline Cutaway',
    shortLabel: 'L7: Internal',
    purpose: 'Inspects the 4 internal stages inside a single API server: Route -> Validate -> Handler -> Serialize.',
    exampleTrace: '1. Route Match -> 2. Validate -> 3. Handler -> 4. Serialize',
    failureModes: ['Schema mismatch', 'Slow serialization', 'Missing X-Request-Id'],
    relatedModuleSlug: 'introduction-to-apis',
    nodes: [
      { id: 'l7-route', label: 'Listener & Router', sublabel: '1. Route Match', icon: 'middleware', wx: -1.9, wy: 0.3, surface: 'processing' },
      { id: 'l7-ctrl', label: 'Controller & Svc', sublabel: '2. Validate + 3. Exec', icon: 'server', wx: 0.1, wy: -0.2, surface: 'positive' },
      { id: 'l7-repo', label: 'Repository', sublabel: '4. Serialize JSON', icon: 'database', wx: 1.9, wy: 0.4, surface: 'database' },
    ],
    edges: [
      { from: 'l7-route', to: 'l7-ctrl', caption: 'Parsed Params', kind: 'request' },
      { from: 'l7-ctrl', to: 'l7-repo', caption: 'SQL + DTO', kind: 'response' },
    ],
  },
];
