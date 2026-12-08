'use client';

import React, { useState } from 'react';
import { apiFetch } from '@/lib/apiClient';

export default function CodingLabPage() {
  const [code, setCode] = useState('const nums = [20, 60, 55, 20];\nconsole.log("Total ms:", nums.reduce((a, b) => a + b, 0));\nreturn nums.reduce((a, b) => a + b, 0);');
  const [output, setOutput] = useState<string>('');

  async function runCode() {
    const res = await apiFetch('/api/v1/lab/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    setOutput(JSON.stringify({ status: res.status, ...(await res.json()) }, null, 2));
  }

  return (
    <div>
      <h1 className="editorial-h1">Coding Lab (Isolated 500ms node:vm)</h1>
      <p className="subtitle-text">
        Executes learner JavaScript inside an isolated node:vm context with a strict 500ms timeout and zero access to process, require, fs, child_process, or net (disabled 403 in serverless fallback).
      </p>
      <textarea aria-label="Sandbox Code" value={code} onChange={(e) => setCode(e.target.value)} className="textarea-paper" />
      <div className="pill-row" style={{ marginTop: 'var(--space-10)' }}>
        <button type="button" className="btn-paper btn-positive" onClick={runCode}>
          Run in Isolated VM
        </button>
        <button type="button" className="btn-paper btn-danger" onClick={() => setCode('return process.env;')}>
          Test Security Boundary (process.env)
        </button>
      </div>
      {output && <pre className="code-block">{output}</pre>}
    </div>
  );
}
