'use client';

import React, { useState } from 'react';
import { apiFetch } from '@/lib/apiClient';

export default function AuthLabPage() {
  const [email, setEmail] = useState('student@api-universe.dev');
  const [password, setPassword] = useState('StudentPass123!');
  const [output, setOutput] = useState<string>('');

  async function login() {
    const res = await apiFetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    setOutput(JSON.stringify({ status: res.status, ...(await res.json()) }, null, 2));
  }

  return (
    <div>
      <h1 className="editorial-h1">Auth, JWT &amp; Refresh Rotation Lab</h1>
      <p className="subtitle-text">Test salted scrypt login, HS256 JWT issuance, and SHA-256 refresh token rotation.</p>
      <div className="viz-toolbar">
        <input aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-paper" />
        <input aria-label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-paper" />
        <button type="button" className="btn-paper btn-positive" onClick={login}>Login</button>
      </div>
      {output && <pre className="code-block">{output}</pre>}
    </div>
  );
}
