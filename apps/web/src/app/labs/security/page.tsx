'use client';

import React, { useState } from 'react';
import { apiFetch } from '@/lib/apiClient';

const OWASP_CONTROLS = [
  { id: 'API1', title: 'API1 · Object Authorization (BOLA)', boundary: 'API -> Storage', control: 'Scope queries by authenticated owner or organizer role.' },
  { id: 'API2', title: 'API2 · Broken Authentication', boundary: 'Browser -> Auth Gate', control: 'Salted scrypt, short-lived JWT, SHA-256 refresh family revocation.' },
  { id: 'API5', title: 'API5 · Function Authorization (BFLA)', boundary: 'Router -> Admin Handler', control: 'Explicit RBAC middleware returning 401/403.' },
  { id: 'API7', title: 'API7 · SSRF & Egress Policy', boundary: 'API -> Outbound', control: 'Disable open proxy forwarding; permit approved internal routes only.' },
];

export default function SecurityLabPage() {
  const [output, setOutput] = useState<string>('');

  async function testSsrfBlock() {
    const res = await apiFetch('/api/v1/playground/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'http://169.254.169.254/latest/meta-data/' }),
    });
    setOutput(JSON.stringify({ control: 'API7 SSRF', status: res.status, body: await res.json() }, null, 2));
  }

  async function testRbacBlock() {
    const res = await apiFetch('/api/v1/admin/audit');
    setOutput(JSON.stringify({ control: 'API5 RBAC', status: res.status, body: await res.json() }, null, 2));
  }

  async function testVmDisabled() {
    const res = await apiFetch('/api/v1/lab/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'return 1 + 1;' }),
    });
    setOutput(JSON.stringify({ control: 'No Arbitrary Execution', status: res.status, body: await res.json() }, null, 2));
  }

  return (
    <div>
      <h1 className="editorial-h1">Security Universe — Trust Boundaries &amp; Defensive Controls</h1>
      <p className="subtitle-text">
        Defensive control demonstrations using prewritten synthetic invalid fixtures—zero live exploit payloads or arbitrary execution.
      </p>

      <div className="cards-grid" style={{ marginBottom: 'var(--space-14)' }}>
        {OWASP_CONTROLS.map((c) => (
          <article key={c.id} className="paper-card">
            <span className="pill pill-mono">{c.boundary}</span>
            <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>{c.title}</h2>
            <p className="subtitle-text">{c.control}</p>
          </article>
        ))}
      </div>

      <div className="pill-row">
        <button type="button" className="btn-paper btn-danger" onClick={testSsrfBlock}>
          Test Non-Approved Egress Block (403)
        </button>
        <button type="button" className="btn-paper" onClick={testRbacBlock}>
          Test Unauthenticated Admin Audit (401)
        </button>
        <button type="button" className="btn-paper" onClick={testVmDisabled}>
          Verify Arbitrary node:vm Execution Disabled (403)
        </button>
      </div>
      {output && <pre className="code-block">{output}</pre>}
    </div>
  );
}
