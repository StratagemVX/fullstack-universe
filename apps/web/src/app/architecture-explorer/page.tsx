import React from 'react';
import Link from 'next/link';

const STYLES = [
  { name: 'REST', transport: 'HTTP/1.1+', payload: 'JSON / Problem Details', bestFor: 'Public resource APIs, CDN caching, CRUD', lab: '/rest-mastery' },
  { name: 'GraphQL', transport: 'HTTP POST /graphql', payload: 'Typed JSON Graph', bestFor: 'Nested UI data graphs & aliases', lab: '/labs/graphql' },
  { name: 'gRPC & Connect', transport: 'HTTP/2 + Protobuf', payload: 'Binary Protobuf / JSON', bestFor: 'High-throughput internal microservices', lab: '/labs/grpc' },
  { name: 'WebSockets & SSE', transport: 'RFC 6455 / text/event-stream', payload: 'Frames / UTF-8 Events', bestFor: 'Real-time feeds & AI token streaming', lab: '/labs/websocket' },
];

export default function ArchitectureExplorerPage() {
  return (
    <div>
      <h1 className="editorial-h1">Architecture Explorer</h1>
      <p className="subtitle-text">Compare major API architectural styles and jump straight into their interactive labs.</p>
      <div className="cards-grid">
        {STYLES.map((s) => (
          <article key={s.name} className="paper-card">
            <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>{s.name}</h2>
            <p className="subtitle-text">{s.bestFor}</p>
            <div className="callout-box callout-neutral">
              <div><strong>Transport:</strong> {s.transport}</div>
              <div><strong>Payload:</strong> {s.payload}</div>
            </div>
            <Link href={s.lab} className="btn-paper btn-positive">Open Lab →</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
