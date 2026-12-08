'use client';

import React, { useState } from 'react';
import { apiFetch } from '@/lib/apiClient';

export default function PlaygroundPage() {
  const [method, setMethod] = useState('GET');
  const [path, setPath] = useState('/api/v1/products');
  const [body, setBody] = useState('{\n  "product_id": 1,\n  "quantity": 1\n}');
  const [proxyUrl, setProxyUrl] = useState('http://localhost:4000/api/health');
  const [status, setStatus] = useState<string | null>(null);
  const [responseText, setResponseText] = useState<string>('');

  async function sendDirect() {
    setStatus('Sending...');
    const res = await apiFetch(path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: method !== 'GET' && method !== 'DELETE' ? body : undefined,
    });
    setStatus(`${res.status} ${res.statusText}`);
    setResponseText(await res.text());
  }

  async function sendViaProxy() {
    setStatus('Proxying...');
    const res = await apiFetch('/api/v1/playground/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: proxyUrl, method: 'GET' }),
    });
    setStatus(`${res.status} ${res.statusText}`);
    setResponseText(await res.text());
  }

  return (
    <div>
      <h1 className="editorial-h1">API Playground</h1>
      <p className="subtitle-text">
        Send live HTTP requests to the educational sandbox or test the SSRF-allowlisted proxy.
      </p>

      <div className="paper-card" style={{ marginBottom: 'var(--space-14)' }}>
        <div className="viz-toolbar">
          <select aria-label="Method" value={method} onChange={(e) => setMethod(e.target.value)} className="select-paper">
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
            <option value="DELETE">DELETE</option>
          </select>
          <input
            aria-label="Endpoint path"
            value={path}
            onChange={(e) => setPath(e.target.value)}
            className="input-paper"
            style={{ flex: 1 }}
          />
          <button type="button" className="btn-paper btn-positive" onClick={sendDirect}>
            Send Request
          </button>
        </div>
        {method !== 'GET' && method !== 'DELETE' && (
          <textarea aria-label="Request Body" value={body} onChange={(e) => setBody(e.target.value)} className="textarea-paper" />
        )}
      </div>

      <div className="paper-card" style={{ marginBottom: 'var(--space-14)' }}>
        <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>SSRF-Guarded Proxy Tester</h2>
        <div className="viz-toolbar">
          <input
            aria-label="Proxy target URL"
            value={proxyUrl}
            onChange={(e) => setProxyUrl(e.target.value)}
            className="input-paper"
            style={{ flex: 1 }}
          />
          <button type="button" className="btn-paper" onClick={sendViaProxy}>
            Execute via Proxy
          </button>
          <button
            type="button"
            className="btn-paper btn-danger"
            onClick={() => setProxyUrl('http://169.254.169.254/latest/meta-data/')}
          >
            Load Metadata SSRF Test
          </button>
        </div>
      </div>

      {status && (
        <div className="paper-card">
          <span className="pill pill-mono">{status}</span>
          <pre className="code-block" style={{ marginTop: 'var(--space-8)' }}>{responseText}</pre>
        </div>
      )}
    </div>
  );
}
