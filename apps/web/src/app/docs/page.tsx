import React from 'react';

export default function DocsPage() {
  return (
    <div>
      <h1 className="editorial-h1">Platform Documentation &amp; Contracts</h1>
      <div className="cards-grid">
        <div className="paper-card">
          <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>OpenAPI 3.1.0 &amp; AsyncAPI 3.0</h2>
          <p className="subtitle-text">Live machine-readable contracts served by @api-universe/api.</p>
          <pre className="code-block">{`GET /api/openapi.json\nGET /api/asyncapi.json\nGET /.well-known/openid-configuration`}</pre>
        </div>
        <div className="paper-card">
          <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>Deployment Architecture</h2>
          <p className="subtitle-text">Frontend deploys to Vercel; stateful Express + WS /ws + SQLite deploys to persistent containers.</p>
          <pre className="code-block">{`Frontend: apps/web (Next.js 15 App Router)\nBackend:  apps/api (Node >=22, Express, node:sqlite, ws, node:vm)`}</pre>
        </div>
      </div>
    </div>
  );
}
