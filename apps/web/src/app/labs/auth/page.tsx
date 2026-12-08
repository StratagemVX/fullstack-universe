'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/apiClient';

export default function AuthLabPage() {
  const [email, setEmail] = useState('student@api-universe.dev');
  const [password, setPassword] = useState('StudentPass123!');
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [runtimeSupport, setRuntimeSupport] = useState<'unknown' | 'express' | 'serverless'>('unknown');
  const [output, setOutput] = useState<string>('');

  function redactToken(tok: string | null): string {
    if (!tok) return 'none';
    return `${tok.slice(0, 10)}...${tok.slice(-6)} (redacted)`;
  }

  async function login() {
    const res = await apiFetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const body = await res.json();
    const isFallback = body.mode === 'serverless-fallback';
    setRuntimeSupport(isFallback ? 'serverless' : 'express');

    if (res.ok && body.accessToken) {
      setAccessToken(body.accessToken);
      setRefreshToken(body.refreshToken ?? null);
      setOutput(
        JSON.stringify(
          {
            step: '1. Login (scrypt + HS256 JWT)',
            status: res.status,
            user: body.user,
            accessToken: redactToken(body.accessToken),
            refreshToken: redactToken(body.refreshToken ?? null),
            expiresIn: body.expiresIn ?? '900s',
          },
          null,
          2,
        ),
      );
    } else {
      setOutput(JSON.stringify({ step: '1. Login', status: res.status, body }, null, 2));
    }
  }

  async function callProtectedMe() {
    const res = await apiFetch('/api/v1/users/me', {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    });
    const body = await res.json();
    setOutput(JSON.stringify({ step: '2. Protected /api/v1/users/me', status: res.status, body }, null, 2));
  }

  async function callAdminAudit() {
    const res = await apiFetch('/api/v1/admin/audit', {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    });
    const body = await res.json();
    setOutput(JSON.stringify({ step: '3. Admin RBAC Check (401/403)', status: res.status, body }, null, 2));
  }

  async function rotateRefresh() {
    const res = await apiFetch('/api/v1/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: refreshToken ?? 'missing' }),
    });
    const body = await res.json();
    if (res.ok && body.accessToken) {
      setAccessToken(body.accessToken);
      setRefreshToken(body.refreshToken ?? null);
    }
    setOutput(
      JSON.stringify(
        {
          step: '4. Refresh Rotation',
          status: res.status,
          accessToken: redactToken(body.accessToken ?? null),
          body: res.ok ? { rotated: true } : body,
        },
        null,
        2,
      ),
    );
  }

  function logout() {
    setAccessToken(null);
    setRefreshToken(null);
    setOutput(JSON.stringify({ step: '5. Logout', cleared: true, message: 'Session tokens cleared from client memory.' }, null, 2));
  }

  return (
    <div>
      <h1 className="editorial-h1">Auth, JWT &amp; Refresh Rotation Lab</h1>
      <p className="subtitle-text">
        Follow an identity over time: salted `scrypt` login, redacted HS256 JWT metadata, protected resource access, RBAC denial (`401`/`403`), refresh rotation, and logout.
      </p>

      <div className="callout-box callout-supporting" style={{ marginBottom: '12px' }}>
        <strong>Runtime Availability:</strong> Full `scrypt` + JWT + SHA-256 refresh rotation runs on the standalone Express + SQLite backend (`npm run dev`, port `4000`). On Vercel serverless fallback, `/api/v1/auth/login` returns `501` instead of faking tokens.
        {runtimeSupport === 'serverless' && ' (Currently on Serverless Fallback)'}
      </div>

      <div className="viz-toolbar">
        <input aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-paper" />
        <input aria-label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-paper" />
        <button type="button" className="btn-paper btn-positive" onClick={login}>1. Login</button>
        <button type="button" className="btn-paper" onClick={callProtectedMe}>2. GET /users/me</button>
        <button type="button" className="btn-paper" onClick={callAdminAudit}>3. Test Admin RBAC</button>
        <button type="button" className="btn-paper" onClick={rotateRefresh}>4. Rotate Refresh</button>
        <button type="button" className="btn-paper btn-danger" onClick={logout}>5. Logout</button>
      </div>

      <div className="pill-row" style={{ marginBottom: '10px' }}>
        <span className="pill pill-mono">Session: {accessToken ? 'Authenticated (redacted)' : 'Signed out'}</span>
        <Link href="/backend/b05-01-authentication-vs-authorization" className="btn-paper">
          AuthN vs AuthZ Lesson →
        </Link>
      </div>

      {output && <pre className="code-block">{output}</pre>}
    </div>
  );
}
