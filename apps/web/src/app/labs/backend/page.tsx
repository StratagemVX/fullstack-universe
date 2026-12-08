import React from 'react';
import Link from 'next/link';

const BACKEND_LABS = [
  { title: 'SQLite & Transactions Explorer', desc: 'Inspect normalized tables, foreign keys, and ACID state.', href: '/database-explorer' },
  { title: 'API Playground & Contracts', desc: 'Execute approved HTTP requests and inspect headers & status.', href: '/playground' },
  { title: 'GraphQL Field & Resolver Lab', desc: 'Query nested product graphs and inspect resolver results.', href: '/labs/graphql' },
  { title: 'gRPC & Connect RPC Lab', desc: 'Inspect .proto contracts and call unary GetStock.', href: '/labs/grpc' },
  { title: 'WebSocket & SSE Lab', desc: 'Inspect RFC 6455 lifecycle, close code 1006, and replay.', href: '/labs/websocket' },
  { title: 'Signed Webhooks Lab', desc: 'HMAC-SHA256 signing, verification, and deduplication.', href: '/labs/webhooks' },
];

export default function BackendLabsPage() {
  return (
    <div>
      <h1 className="editorial-h1">Backend Interactive Labs</h1>
      <p className="subtitle-text">Routing, SQL transactions, multi-protocol surfaces, caching, and async events.</p>
      <div className="cards-grid">
        {BACKEND_LABS.map((lab) => (
          <article key={lab.href} className="paper-card">
            <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>{lab.title}</h2>
            <p className="subtitle-text">{lab.desc}</p>
            <Link href={lab.href} className="btn-paper btn-positive">Open Lab →</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
