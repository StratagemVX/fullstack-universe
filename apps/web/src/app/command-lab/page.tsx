'use client';

import React, { useState } from 'react';
import { apiFetch } from '@/lib/apiClient';

export default function CommandLabPage() {
  const [cmd, setCmd] = useState('curl -i http://localhost:4000/api/health');
  const [output, setOutput] = useState<string>('');

  async function runSafeCurl() {
    const match = cmd.trim().match(/^curl\s+(?:-i\s+)?(https?:\/\/\S+|\/\S+)$/);
    if (!match) {
      setOutput('Blocked: Only approved educational `curl <path-or-localhost-url>` commands are permitted. No host shell is spawned.');
      return;
    }
    const rawTarget = match[1];
    const path = rawTarget.startsWith('http') ? new URL(rawTarget).pathname : rawTarget;
    const res = await apiFetch(path);
    const body = await res.text();
    setOutput(`HTTP/1.1 ${res.status} ${res.statusText}\nX-Request-Id: ${res.headers.get('x-request-id') ?? 'local'}\n\n${body}`);
  }

  return (
    <div>
      <h1 className="editorial-h1">Command Laboratory (Safe cURL)</h1>
      <p className="subtitle-text">
        No host shell is exposed; only parsed, approved educational cURL HTTP requests against the sandbox are executed.
      </p>
      <div className="viz-toolbar">
        <input
          aria-label="cURL command"
          value={cmd}
          onChange={(e) => setCmd(e.target.value)}
          className="input-paper"
          style={{ flex: 1 }}
        />
        <button type="button" className="btn-paper btn-positive" onClick={runSafeCurl}>
          Execute Safe cURL
        </button>
      </div>
      {output && <pre className="code-block">{output}</pre>}
    </div>
  );
}
