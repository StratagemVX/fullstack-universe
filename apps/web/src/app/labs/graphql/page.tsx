'use client';

import React, { useState } from 'react';
import { apiFetch } from '@/lib/apiClient';

export default function GraphqlLabPage() {
  const [query, setQuery] = useState('{\n  products {\n    id\n    sku\n    name\n    price_cents\n  }\n}');
  const [result, setResult] = useState<string>('');

  async function runQuery() {
    const res = await apiFetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    });
    setResult(JSON.stringify(await res.json(), null, 2));
  }

  return (
    <div>
      <h1 className="editorial-h1">GraphQL Lab (/graphql)</h1>
      <p className="subtitle-text">Execute GraphQL queries with root/field selections against the backend.</p>
      <textarea aria-label="GraphQL Query" value={query} onChange={(e) => setQuery(e.target.value)} className="textarea-paper" />
      <div className="pill-row" style={{ marginTop: 'var(--space-10)' }}>
        <button type="button" className="btn-paper btn-positive" onClick={runQuery}>Run GraphQL Query</button>
      </div>
      {result && <pre className="code-block">{result}</pre>}
    </div>
  );
}
