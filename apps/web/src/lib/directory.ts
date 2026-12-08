export interface DirectoryDestination {
  href: string;
  title: string;
  group: 'Learning Paths' | 'Practice & Labs' | 'Projects & Progress' | 'Reference & Credits';
  description: string;
}

export const DIRECTORY_DESTINATIONS: DirectoryDestination[] = [
  // Learning Paths
  { href: '/', title: 'Home · Robotics Workshop', group: 'Learning Paths', description: 'Send your first request and trace every layer.' },
  { href: '/frontend', title: 'Frontend Path (120 Modules)', group: 'Learning Paths', description: 'F01–F12: HTML, CSS, JS, React, State, A11y & Testing.' },
  { href: '/backend', title: 'Backend Path (120 Modules)', group: 'Learning Paths', description: 'B01–B12: HTTP, SQL, AuthZ, Protocols & Ops.' },
  { href: '/fullstack', title: 'Full-Stack Integrated Lab', group: 'Learning Paths', description: 'Follow both sides of one trace end-to-end.' },
  { href: '/roadmap', title: '24-Track Roadmap', group: 'Learning Paths', description: 'Complete Frontend + Backend progression sequence.' },
  { href: '/modules', title: 'All 240 Modules', group: 'Learning Paths', description: 'Filterable catalog across F01–F12 and B01–B12.' },
  { href: '/rest-mastery', title: 'REST Mastery Specialization', group: 'Learning Paths', description: 'HTTP semantics, ETags, idempotency, and RFC 9457.' },

  // Practice & Labs
  { href: '/playground', title: 'API Playground', group: 'Practice & Labs', description: 'Typed request builder against approved fixtures.' },
  { href: '/visual-lab', title: 'Visual Lab (37 Scene Families)', group: 'Practice & Labs', description: 'Frontend, API, Testing, and Security 2.5D scenes.' },
  { href: '/2.5d-world', title: '2.5D Architecture World', group: 'Practice & Labs', description: '7-layer semantic zoom architecture explorer.' },
  { href: '/labs/frontend', title: 'Frontend Interactive Labs', group: 'Practice & Labs', description: 'DOM, CSS box model, Flexbox/Grid & Event Loop.' },
  { href: '/labs/backend', title: 'Backend Interactive Labs', group: 'Practice & Labs', description: 'Routing, SQL transactions, Cache & Queues.' },
  { href: '/labs/testing', title: 'Testing Universe (Arrange–Act–Assert)', group: 'Practice & Labs', description: 'Run FE/BE assertions and inspect pass/fail evidence.' },
  { href: '/labs/security', title: 'Security & OWASP Lab', group: 'Practice & Labs', description: '6-frame trust-boundary and defensive control scenes.' },
  { href: '/database-explorer', title: 'Database Explorer', group: 'Practice & Labs', description: 'Table view and before/after transaction diffs.' },
  { href: '/coding-lab', title: 'Controlled Exercise Evaluator', group: 'Practice & Labs', description: 'Predefined safe exercises with expected vs actual checks.' },
  { href: '/command-lab', title: 'Command Lab (Safe cURL)', group: 'Practice & Labs', description: 'Restricted HTTP request & Git/test simulation.' },
  { href: '/architecture-builder', title: 'Architecture Builder', group: 'Practice & Labs', description: 'Compose topologies and compare cache/worker impact.' },
  { href: '/debugging', title: 'Debugging Lab', group: 'Practice & Labs', description: 'Symptom → trace → diagnosis → fix → passing test.' },
  { href: '/architecture-explorer', title: 'Architecture Explorer', group: 'Practice & Labs', description: 'Compare REST, GraphQL, gRPC, and event-driven designs.' },
  { href: '/labs/graphql', title: 'GraphQL Lab', group: 'Practice & Labs', description: 'Field selection, resolvers, and partial errors.' },
  { href: '/labs/grpc', title: 'gRPC & Connect Lab', group: 'Practice & Labs', description: 'Unary Connect JSON/Protobuf inspection.' },
  { href: '/labs/websocket', title: 'WebSocket Lab', group: 'Practice & Labs', description: 'RFC 6455 lifecycle, 1006, and replay mode.' },
  { href: '/labs/webhooks', title: 'Webhooks Lab', group: 'Practice & Labs', description: 'HMAC-SHA256 signing, verification, and deduplication.' },
  { href: '/labs/auth', title: 'Auth & Session Lab', group: 'Practice & Labs', description: 'Who are you? Login, cookies, tokens, and expiry.' },
  { href: '/labs/monitoring', title: 'Monitoring & Metrics Lab', group: 'Practice & Labs', description: 'Correlate browser, API, and DB spans.' },

  // Projects & Progress
  { href: '/projects', title: '24 Track Capstones', group: 'Projects & Progress', description: 'Rubric-backed Frontend & Backend capstones.' },
  { href: '/progress', title: 'Learner Progress', group: 'Projects & Progress', description: 'Visited, practiced, verified, and mastered counts.' },
  { href: '/bookmarks', title: 'Bookmarks', group: 'Projects & Progress', description: 'Saved lessons with step restoration.' },
  { href: '/notes', title: 'Study Notes', group: 'Projects & Progress', description: 'Lesson-anchored notes with JSON export.' },

  // Reference & Credits
  { href: '/encyclopedia', title: 'Encyclopedia', group: 'Reference & Credits', description: 'Browser, HTTP, testing, security & delivery guides.' },
  { href: '/glossary', title: 'Glossary', group: 'Reference & Credits', description: 'Beginner-friendly terms with examples & timing.' },
  { href: '/interview-prep', title: 'Interview Prep (240 Questions)', group: 'Reference & Credits', description: 'Explain → Debug → Design interview questions.' },
  { href: '/docs', title: 'Docs & Contracts', group: 'Reference & Credits', description: 'OpenAPI, AsyncAPI, and capability matrix.' },
  { href: '/settings', title: 'Settings & Accessibility', group: 'Reference & Credits', description: 'Depth mode, reduced motion, and contrast.' },
  { href: '/credits', title: 'Credits & Attribution', group: 'Reference & Credits', description: 'Creator handle and Designed to Scale reference credit.' },
];
