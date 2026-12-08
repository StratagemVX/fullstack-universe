'use client';

import React, { useState } from 'react';
import { apiFetch } from '@/lib/apiClient';

export default function SecurityLabPage() {
  const [output, setOutput] = useState<string>('');

  async function testSsrf() {
    const res = await apiFetch('/api/v1/playground/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'http://169.254.169.254/latest/meta-data/' }),
    });
    setOutput(JSON.stringify({ status: res.status, ...(await res.json()) }, null, 2));
  }

  async function testBola() {
    const res = await apiFetch('/api/v1/admin/audit');
    setOutput(JSON.stringify({ status: res.status, ...(await res.json()) }, null, 2));
  }

  return (
    <div>
      <h1 className="editorial-h1">Security &amp; OWASP API Top 10 Lab</h1>
      <p className="subtitle-text">Verify defensive mitigations for SSRF (API7), BOLA/BFLA (API1/API5), and isolated VM execution.</p>
      <div className="pill-row">
        <button type="button" className="btn-paper btn-danger" onClick={testSsrf}>Test SSRF Metadata Block (403)</button>
        <button type="button" className="btn-paper" onClick={testBola}>Test Unauthenticated Admin Audit (401)</button>
      </div>
      {output && <pre className="code-block">{output}</pre>}
    </div>
  );
}
