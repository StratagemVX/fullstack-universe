export interface DirectoryDestination {
  href: string;
  title: string;
  group: 'Curriculum' | 'Interactive Labs' | 'Specialized Labs' | 'Reference & Learner';
  description: string;
}

export const DIRECTORY_DESTINATIONS: DirectoryDestination[] = [
  // Curriculum (5)
  { href: '/', title: 'Guided 2.5D Request Lesson', group: 'Curriculum', description: 'Interactive 10-step API request & scaling showcase.' },
  { href: '/roadmap', title: '12-Level Roadmap', group: 'Curriculum', description: 'Zero-to-Mastery progression across L1–L12.' },
  { href: '/modules', title: 'All 120 Modules', group: 'Curriculum', description: 'Complete searchable index of 120 API engineering modules.' },
  { href: '/rest-mastery', title: 'REST Mastery Track', group: 'Curriculum', description: 'HTTP semantics, ETags, idempotency, and RFC 9457.' },
  { href: '/projects', title: '12 Capstone Projects', group: 'Curriculum', description: 'Production system blueprints, contracts, and rubrics.' },

  // Interactive Labs (8)
  { href: '/playground', title: 'API Playground', group: 'Interactive Labs', description: 'Execute live requests against the educational sandbox.' },
  { href: '/visual-lab', title: 'Visual Lab (17 Families)', group: 'Interactive Labs', description: 'Explore all 17 collision-free 2.5D isometric diagram families.' },
  { href: '/2.5d-world', title: '2.5D Architecture World (7 Layers)', group: 'Interactive Labs', description: 'Interactive 7-layer isometric architecture explorer.' },
  { href: '/database-explorer', title: 'Database Explorer', group: 'Interactive Labs', description: 'Inspect SQLite tables, foreign keys, and ACID state.' },
  { href: '/coding-lab', title: 'Coding Lab (Isolated VM)', group: 'Interactive Labs', description: 'Run JavaScript snippets in a 500ms-timeout node:vm sandbox.' },
  { href: '/command-lab', title: 'Command Lab (Safe cURL)', group: 'Interactive Labs', description: 'Execute approved HTTP cURL commands against the sandbox.' },
  { href: '/architecture-builder', title: 'Architecture Builder', group: 'Interactive Labs', description: 'Compose multi-node API topologies with collision layout.' },
  { href: '/debugging', title: 'Debugging Lab', group: 'Interactive Labs', description: 'Diagnose 412, 409, 422, and 504 RFC 9457 failure scenarios.' },

  // Specialized Labs (8)
  { href: '/architecture-explorer', title: 'Architecture Explorer', group: 'Specialized Labs', description: 'Compare REST, GraphQL, gRPC, and event-driven tradeoffs.' },
  { href: '/labs/graphql', title: 'GraphQL Lab', group: 'Specialized Labs', description: 'Run GraphQL queries, aliases, and field selections.' },
  { href: '/labs/grpc', title: 'gRPC & Connect Lab', group: 'Specialized Labs', description: 'Inspect .proto contracts and invoke Connect JSON/gRPC.' },
  { href: '/labs/websocket', title: 'WebSocket Lab', group: 'Specialized Labs', description: 'Test RFC 6455 WS /ws frames and close code 1006 behavior.' },
  { href: '/labs/webhooks', title: 'Webhooks Lab', group: 'Specialized Labs', description: 'Dispatch and verify HMAC-SHA256 signed webhook deliveries.' },
  { href: '/labs/auth', title: 'Auth & JWT Lab', group: 'Specialized Labs', description: 'Test scrypt login, HS256 JWTs, and refresh token rotation.' },
  { href: '/labs/security', title: 'Security & OWASP Lab', group: 'Specialized Labs', description: 'Verify SSRF 403 allowlists, RBAC 401/403, and VM isolation.' },
  { href: '/labs/monitoring', title: 'Monitoring & Metrics Lab', group: 'Specialized Labs', description: 'Observe p50/p95/p99 latency and golden signals.' },

  // Reference & Learner (8)
  { href: '/encyclopedia', title: 'API Encyclopedia', group: 'Reference & Learner', description: 'Deep-dive reference articles on RFCs and standards.' },
  { href: '/glossary', title: 'Glossary', group: 'Reference & Learner', description: 'Searchable definitions of core API engineering terms.' },
  { href: '/interview-prep', title: 'Interview Prep (120 Questions)', group: 'Reference & Learner', description: '120 staff-grade API interview questions (40/page).' },
  { href: '/progress', title: 'Learner Progress', group: 'Reference & Learner', description: 'Track completed modules, exercises, and quiz scores.' },
  { href: '/bookmarks', title: 'Bookmarks', group: 'Reference & Learner', description: 'Quick access to saved modules and labs.' },
  { href: '/notes', title: 'Study Notes', group: 'Reference & Learner', description: 'Personal markdown/text notes persisted locally.' },
  { href: '/docs', title: 'Platform Docs & OpenAPI', group: 'Reference & Learner', description: 'OpenAPI 3.1, AsyncAPI 3.0, and deployment guides.' },
  { href: '/settings', title: 'Settings & Accessibility', group: 'Reference & Learner', description: 'Configure learning depth mode and reduced motion.' },
];
