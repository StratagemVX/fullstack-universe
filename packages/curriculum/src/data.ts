import { CURRICULUM_LEVELS, CURRICULUM_MODULES } from './tracks.js';
import type {
  ArchitectureLayer,
  CapstoneProject,
  EncyclopediaEntry,
  GlossaryTerm,
  InterviewQuestion,
} from './types.js';

export const CAPSTONE_PROJECTS: CapstoneProject[] = CURRICULUM_LEVELS.map((level, idx) => ({
  id: `${level.code.toLowerCase()}-capstone`,
  number: idx + 1,
  path: level.path,
  trackCode: level.code,
  title: `${level.code} Capstone: ${level.outcome.replace(/\.$/, '')}`,
  domain: level.coreTopics.slice(0, 3).join(' · '),
  difficulty: level.difficulty,
  summary: level.outcome,
  architecturePattern:
    level.path === 'frontend'
      ? 'Accessible semantic UI, typed state boundaries, deterministic error/loading/success transitions, and Playwright E2E verification.'
      : 'Layered router/controller/service/repository architecture, parameterized SQL transactions, RBAC checks, and integration tests.',
  contracts:
    level.path === 'frontend'
      ? ['WCAG 2.2 AA Keyboard & Contrast', 'Typed API Client Schema', 'Zero Horizontal Overflow (320px–1920px)']
      : ['OpenAPI 3.1.0 Contract', 'RFC 9457 application/problem+json', 'Atomic SQLite Transaction + Idempotency-Key'],
  schemas: ['workshops', 'reservations', 'products', 'orders', 'audit_logs'],
  rubric: [
    'Feature Correctness (happy path + boundary/failure fixture)',
    'Trace Explanation (identifies actor, state delta, and return path)',
    'Test Quality (failing assertion → fix → passing rerun)',
    'Security & Accessibility Reasoning (least privilege, redaction, keyboard focus)',
  ],
}));

export const ENCYCLOPEDIA_ENTRIES: EncyclopediaEntry[] = [
  {
    slug: 'browser-render-pipeline',
    title: 'Browser Render Pipeline: HTML, CSSOM, Layout & Paint',
    category: 'Frontend',
    rfcOrStandard: 'HTML Living Standard / CSSOM',
    summary: 'How browsers parse HTML into a DOM tree, resolve CSS specificity into CSSOM, compute box geometry, and composite pixels.',
    keyTakeaways: [
      'Local DOM/CSS toggles do not send network requests.',
      'Semantic landmarks and heading order feed the accessibility tree alongside visual layout.',
    ],
    relatedPath: '/frontend',
  },
  {
    slug: 'event-loop-and-react-commit',
    title: 'JavaScript Event Loop & React Render/Commit Cycle',
    category: 'Frontend',
    rfcOrStandard: 'ECMAScript / React 19',
    summary: 'Microtasks drain before the next paint; React batches state snapshots, reconciles keyed elements, and commits DOM updates.',
    keyTakeaways: [
      'Abort stale fetch requests on navigation or superseding selection.',
      'fetch() resolves on HTTP 4xx/5xx—always check response.ok before rendering success.',
    ],
    relatedPath: '/labs/frontend',
  },
  {
    slug: 'http-semantics-rfc-9110',
    title: 'HTTP Semantics (RFC 9110) & Conditional Writes',
    category: 'Backend',
    rfcOrStandard: 'RFC 9110',
    summary: 'Defines safe/idempotent methods, status codes, content negotiation, and ETag/If-Match optimistic concurrency.',
    keyTakeaways: [
      'POST is not idempotent without an explicit Idempotency-Key.',
      'Use 412 Precondition Failed when If-Match ETag checks fail.',
    ],
    relatedPath: '/rest-mastery',
  },
  {
    slug: 'problem-details-rfc-9457',
    title: 'Problem Details for HTTP APIs (RFC 9457)',
    category: 'Backend',
    rfcOrStandard: 'RFC 9457',
    summary: 'Standard machine-readable JSON error envelope (`application/problem+json`) with type, title, status, detail, and instance.',
    keyTakeaways: [
      'Return consistent error schemas without leaking stack traces or secrets.',
      'Correlate client errors with backend spans using X-Request-Id.',
    ],
    relatedPath: '/debugging',
  },
  {
    slug: 'owasp-api-and-session-security',
    title: 'OWASP API Security, Sessions, Cookies & CORS',
    category: 'Security',
    rfcOrStandard: 'OWASP API Top 10 (2023)',
    summary: 'Enforce server-side AuthN, RBAC/object ownership (API1/API5), HttpOnly/SameSite cookies, CORS origin policies, and SSRF allowlists.',
    keyTakeaways: [
      'CORS is a browser read policy, never a substitute for server authorization.',
      'Never use node:vm as an untrusted code security boundary.',
    ],
    relatedPath: '/labs/security',
  },
  {
    slug: 'testing-pyramid-and-contracts',
    title: 'Full-Stack Testing: Unit, Integration, Contract & E2E',
    category: 'Testing',
    rfcOrStandard: 'Arrange–Act–Assert',
    summary: 'Combine deterministic unit/component tests, disposable SQLite integration tests, OpenAPI contract checks, and Playwright E2E.',
    keyTakeaways: [
      'Only real assertions against observed DOM or persisted DB rows earn mastery.',
      'Never mark a test passing solely because an animation reached its final step.',
    ],
    relatedPath: '/labs/testing',
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Cookie',
    category: 'Identity & Browser',
    definition: 'A small key-value piece of data stored by the browser and automatically attached to matching-origin HTTP requests.',
    example: 'Set-Cookie: sid=demo_123; HttpOnly; SameSite=Lax',
    whenItMatters: 'Matters at step 4 (crossing the boundary) when deciding whether browser credentials travel automatically and whether JavaScript can read them (HttpOnly blocks JS).',
  },
  {
    term: 'Session',
    category: 'Identity',
    definition: 'Server-side state representing an authenticated user’s active visit, usually referenced by an opaque session ID.',
    example: 'Session { id: "sess_88", principal: "student-demo", role: "student", expiresAt: ... }',
    whenItMatters: 'Matters at step 5 (Identify & Authorize) and step 9 (Expired Session) because revoking a server session immediately blocks future requests.',
  },
  {
    term: 'Token',
    category: 'Identity',
    definition: 'A signed or opaque credential (such as a short-lived JWT) presented by a client to prove identity or delegated scope.',
    example: 'Authorization: Bearer <signed-jwt>',
    whenItMatters: 'Matters when comparing stateless short-lived access tokens against stateful server sessions—and why secrets must never be stored in URLs or client logs.',
  },
  {
    term: 'Permission',
    category: 'Authorization',
    definition: 'A server-enforced rule deciding whether an authenticated principal may perform a specific action on a specific resource.',
    example: 'Only the reservation owner or an organizer role can cancel reservation #42.',
    whenItMatters: 'Matters at step 5 after authentication: knowing who the user is (AuthN) is separate from permitting the write (AuthZ).',
  },
  {
    term: 'Idempotency-Key',
    category: 'Reliability',
    definition: 'A client-supplied unique identifier ensuring retried POST requests commit at most once.',
    example: 'Idempotency-Key: ws-reserve-001',
    whenItMatters: 'Matters at step 6 & step 10 when a network retry replays a seat reservation without creating a duplicate booking.',
  },
  {
    term: 'ETag',
    category: 'HTTP',
    definition: 'An opaque version validator for a resource used with If-None-Match (304) and If-Match (412).',
    example: 'If-Match: "p-1-v2"',
    whenItMatters: 'Prevents two concurrent editors from silently overwriting each other’s updates.',
  },
  {
    term: 'Hydration',
    category: 'Frontend',
    definition: 'Attaching client-side React event handlers to server-rendered HTML markup without discarding the DOM.',
    example: 'Server renders <button>Reserve seat</button>; client hydrates click listener.',
    whenItMatters: 'Explains why initial HTML can appear before interactive JavaScript finishes loading.',
  },
  {
    term: 'ACID Transaction',
    category: 'Database',
    definition: 'Database guarantee that grouped reads and writes succeed or roll back atomically without partial state.',
    example: 'BEGIN IMMEDIATE; UPDATE workshops SET seats_left = seats_left - 1 WHERE id = ? AND seats_left >= 1; COMMIT;',
    whenItMatters: 'Matters at step 6 when two competing learners try to reserve the final seat at the same time.',
  },
];

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = CURRICULUM_MODULES.map((mod, idx) => {
  const stages: Array<'explain' | 'debug' | 'design'> = ['explain', 'debug', 'design'];
  const stage = stages[idx % 3];
  const promptByStage =
    stage === 'explain'
      ? `Explain how "${mod.title}" works end-to-end and what "${mod.acceptanceCheck}" proves.`
      : stage === 'debug'
        ? `Debug a failure in "${mod.title}" where "${mod.visualExperiment}" produces "${mod.failureFixture.expectedStatus}". How do you trace and fix it?`
        : `Design a production-ready "${mod.title}" flow that satisfies "${mod.acceptanceCheck}" under concurrency and failure.`;

  return {
    id: idx + 1,
    path: mod.path,
    stage,
    level: mod.difficulty,
    topic: mod.levelTitle,
    question: `Q${idx + 1} [${stage.toUpperCase()} · ${mod.id}]: ${promptByStage}`,
    answer: `${mod.perspectives.developer} ${mod.perspectives.architect}`,
    followUp: mod.failureFixture.recovery,
  };
});

export const ARCHITECTURE_LAYERS: ArchitectureLayer[] = [
  {
    id: 'layer-1',
    layerNumber: 1,
    name: 'Browser UI & Local State',
    shortLabel: 'L1: Browser',
    purpose: 'Parses HTML/CSS, manages local DOM state without unnecessary network calls, and paints updated UI.',
    exampleTrace: 'Click Details toggle -> DOM updated (0 HTTP requests)',
    failureModes: ['Hydration mismatch', 'Stale UI state', 'Horizontal overflow'],
    relatedModuleSlug: 'f04-01-browser-architecture',
    nodes: [
      { id: 'l1-browser', label: 'Browser', sublabel: 'Robotics workshop · 1 seat', icon: 'browser-window', wx: -1.8, wy: 0.3, surface: 'positive' },
      { id: 'l1-dom', label: 'DOM + CSSOM', sublabel: 'Local Toggle', icon: 'dom-tree', wx: 0.4, wy: -0.9, surface: 'supporting' },
      { id: 'l1-js', label: 'Event Loop', sublabel: 'Task + Microtask', icon: 'js-runtime', wx: 1.6, wy: 0.8, surface: 'processing' },
    ],
    edges: [
      { from: 'l1-browser', to: 'l1-dom', caption: 'Local DOM update', kind: 'request' },
      { from: 'l1-dom', to: 'l1-js', caption: 'Submit handler', kind: 'handshake' },
    ],
  },
  {
    id: 'layer-2',
    layerNumber: 2,
    name: 'Network, DNS & Transport Boundary',
    shortLabel: 'L2: Network',
    purpose: 'Resolves DNS (cached or cold), reuses TLS 1.3 / HTTP/2 connections, and carries POST across the boundary.',
    exampleTrace: 'POST /api/v1/workshops/robotics/reserve (same-origin)',
    failureModes: ['DNS NXDOMAIN', 'CORS preflight block', 'Client timeout'],
    relatedModuleSlug: 'b01-03-dns',
    nodes: [
      { id: 'l2-client', label: 'Browser', sublabel: 'fetch() POST', icon: 'laptop', wx: -1.8, wy: 0.2, surface: 'positive' },
      { id: 'l2-dns', label: 'DNS Resolver', sublabel: 'Cached · 5 min', icon: 'dns', wx: 0.4, wy: -1.1, surface: 'supporting' },
      { id: 'l2-edge', label: 'Edge Gateway', sublabel: 'TLS 1.3 Reused', icon: 'gateway', wx: 1.7, wy: 0.8, surface: 'processing' },
    ],
    edges: [
      { from: 'l2-client', to: 'l2-dns', caption: 'Cached DNS', kind: 'handshake' },
      { from: 'l2-client', to: 'l2-edge', caption: 'POST /reserve', kind: 'request' },
    ],
  },
  {
    id: 'layer-3',
    layerNumber: 3,
    name: 'Routing, Identity & Authorization Gate',
    shortLabel: 'L3: Auth Gate',
    purpose: 'Authenticates the demo session, checks workshop role/ownership, and validates the request schema.',
    exampleTrace: 'Principal: student-demo -> Permission: workshop:reserve -> ALLOW',
    failureModes: ['401 Expired Session', '403 Insufficient Permission', '422 Validation Error'],
    relatedModuleSlug: 'b05-01-authentication-versus-authorization',
    nodes: [
      { id: 'l3-router', label: 'Router', sublabel: 'POST /reserve', icon: 'middleware', wx: -1.8, wy: 0.2, surface: 'processing' },
      { id: 'l3-auth', label: 'Policy Gate', sublabel: 'AuthN + AuthZ', icon: 'lock', wx: 0.3, wy: -0.3, surface: 'supporting' },
      { id: 'l3-svc', label: 'Service', sublabel: 'Domain Rules', icon: 'server', wx: 1.8, wy: 0.6, surface: 'positive' },
    ],
    edges: [
      { from: 'l3-router', to: 'l3-auth', caption: 'Check session', kind: 'handshake' },
      { from: 'l3-auth', to: 'l3-svc', caption: 'Authorized', kind: 'request' },
    ],
  },
  {
    id: 'layer-4',
    layerNumber: 4,
    name: 'Domain Service & Cutaway Pipeline',
    shortLabel: 'L4: Service',
    purpose: 'Executes business invariants inside logical cutaways without spawning extra physical servers.',
    exampleTrace: 'Route -> Validate -> AuthZ -> Reserve Seat -> Serialize 201',
    failureModes: ['409 Last-seat conflict', 'Duplicate retry without Idempotency-Key'],
    relatedModuleSlug: 'b03-05-controllers',
    nodes: [
      { id: 'l4-mw', label: 'Middleware', sublabel: 'X-Request-Id', icon: 'middleware', wx: -1.8, wy: 0.2, surface: 'processing' },
      { id: 'l4-srv', label: 'API Service', sublabel: 'Cutaway Pipeline', icon: 'server', wx: 0.2, wy: 0.0, surface: 'positive', utilizationPct: 28 },
      { id: 'l4-db', label: 'Database', sublabel: 'ACID Commit', icon: 'database', wx: 2.0, wy: -0.3, surface: 'database' },
    ],
    edges: [
      { from: 'l4-mw', to: 'l4-srv', caption: 'Validated DTO', kind: 'request' },
      { from: 'l4-srv', to: 'l4-db', caption: 'seats: 1 -> 0', kind: 'request' },
    ],
  },
  {
    id: 'layer-5',
    layerNumber: 5,
    name: 'Storage, Cache & Atomic Commit',
    shortLabel: 'L5: Storage',
    purpose: 'Guarantees atomic seat decrement (before 1 -> after 0), foreign keys, and idempotency replay.',
    exampleTrace: 'BEGIN IMMEDIATE -> UPDATE seats_left = 0 -> COMMIT',
    failureModes: ['409 Insufficient seats', 'Stale cache read'],
    relatedModuleSlug: 'b04-07-transactions',
    nodes: [
      { id: 'l5-srv', label: 'Order Handler', sublabel: 'Idempotency-Key', icon: 'server', wx: -1.7, wy: 0.3, surface: 'processing' },
      { id: 'l5-cache', label: 'Cache', sublabel: 'Invalidate', icon: 'cache', wx: 0.2, wy: -1.1, surface: 'positive' },
      { id: 'l5-db', label: 'SQLite ACID', sublabel: 'seats_left: 1 -> 0', icon: 'database', wx: 1.7, wy: 0.8, surface: 'database' },
    ],
    edges: [
      { from: 'l5-srv', to: 'l5-cache', caption: 'Evict stale count', kind: 'handshake' },
      { from: 'l5-srv', to: 'l5-db', caption: 'Atomic commit', kind: 'request' },
    ],
  },
  {
    id: 'layer-6',
    layerNumber: 6,
    name: 'Async Events & Queued Notification',
    shortLabel: 'L6: Async',
    purpose: 'Keeps user-visible 201 Created independent of background email/webhook notification delivery.',
    exampleTrace: '201 Created returned -> Worker processes confirmation event',
    failureModes: ['Duplicate delivery', 'Worker backpressure'],
    relatedModuleSlug: 'b08-05-message-queues',
    nodes: [
      { id: 'l6-api', label: 'API Service', sublabel: '201 Created', icon: 'server', wx: -1.8, wy: 0.2, surface: 'positive' },
      { id: 'l6-q', label: 'Event Queue', sublabel: 'Outbox', icon: 'queue', wx: 0.3, wy: -0.9, surface: 'supporting' },
      { id: 'l6-w', label: 'Worker', sublabel: 'Notify Student', icon: 'worker', wx: 1.7, wy: 0.8, surface: 'processing' },
    ],
    edges: [
      { from: 'l6-api', to: 'l6-q', caption: 'Enqueue event', kind: 'request' },
      { from: 'l6-q', to: 'l6-w', caption: 'Deliver once', kind: 'response' },
    ],
  },
  {
    id: 'layer-7',
    layerNumber: 7,
    name: 'Testing, Observability & Return Path',
    shortLabel: 'L7: Verify',
    purpose: 'Returns 201 Created to the browser, repaints "Seat reserved", and verifies trace + DB assertions.',
    exampleTrace: '201 Created -> UI: "Seat reserved" -> Assert DB seats_left == 0',
    failureModes: ['fetch() resolves on 409', 'Failing assertion'],
    relatedModuleSlug: 'f11-05-browser-e2e',
    nodes: [
      { id: 'l7-api', label: 'API Service', sublabel: '201 Created', icon: 'server', wx: -1.7, wy: 0.3, surface: 'processing' },
      { id: 'l7-browser', label: 'Browser', sublabel: 'Seat reserved!', icon: 'browser-window', wx: 0.4, wy: -0.8, surface: 'success' },
      { id: 'l7-test', label: 'Test Runner', sublabel: 'Assert + Report', icon: 'test-runner', wx: 1.8, wy: 0.7, surface: 'positive' },
    ],
    edges: [
      { from: 'l7-api', to: 'l7-browser', caption: '201 Created (Return)', kind: 'response' },
      { from: 'l7-browser', to: 'l7-test', caption: 'Assert DOM + DB', kind: 'handshake' },
    ],
  },
];
