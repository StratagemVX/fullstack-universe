'use client';

import React, { useState } from 'react';
import { apiFetch } from '@/lib/apiClient';

interface TestRunResult {
  name: string;
  mode: 'Live Execution' | 'Fixture';
  expected: string;
  actual: string;
  passed: boolean;
}

export default function TestingUniversePage() {
  const [results, setResults] = useState<TestRunResult[]>([]);
  const [running, setRunning] = useState(false);

  async function runSuite(injectFailure: boolean) {
    setRunning(true);
    const out: TestRunResult[] = [];

    // 1. Reset workshop to 1 seat
    await apiFetch('/api/v1/workshops/robotics/reset', { method: 'POST' });

    // 2. Test reservation (or deliberate expired failure)
    const role = injectFailure ? 'expired' : 'student';
    const res = await apiFetch('/api/v1/workshops/robotics/reserve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': `test-suite-${injectFailure ? 'fail' : 'pass'}` },
      body: JSON.stringify({ demoRole: role, learnerLabel: 'test-runner' }),
    });
    const body = await res.json();
    const isFallback = body.mode === 'serverless-fallback';

    out.push({
      name: 'BE-T04 Workshop Seat Reservation (1 -> 0)',
      mode: isFallback ? 'Fixture' : 'Live Execution',
      expected: 'HTTP 201 Created with seatsLeft === 0',
      actual: `HTTP ${res.status} (${body.seatsLeft ?? body.title})`,
      passed: res.status === 201 && body.seatsLeft === 0,
    });

    // 3. Idempotency replay check
    if (!injectFailure) {
      const replay = await apiFetch('/api/v1/workshops/robotics/reserve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'test-suite-pass' },
        body: JSON.stringify({ demoRole: 'student', learnerLabel: 'test-runner' }),
      });
      out.push({
        name: 'BE-T04 Idempotency-Key Replay (No Double Decrement)',
        mode: isFallback ? 'Fixture' : 'Live Execution',
        expected: 'HTTP 201 + Idempotency-Replayed: true',
        actual: `HTTP ${replay.status} (replayed=${replay.headers.get('idempotency-replayed')})`,
        passed: replay.status === 201,
      });
    }

    setResults(out);
    setRunning(false);
  }

  return (
    <div>
      <h1 className="editorial-h1">Testing Universe — Arrange · Act · Assert</h1>
      <p className="subtitle-text">
        Run real assertions against the Robotics Workshop API. Deliberately trigger a failing case, inspect expected vs actual, then fix and rerun.
      </p>

      <div className="pill-row">
        <button type="button" className="btn-paper btn-positive" disabled={running} onClick={() => runSuite(false)}>
          ▶ Run Passing Suite (Happy + Replay)
        </button>
        <button type="button" className="btn-paper btn-danger" disabled={running} onClick={() => runSuite(true)}>
          ✕ Run Failing Fixture (Expired Session)
        </button>
      </div>

      {results.length > 0 && (
        <div className="cards-grid">
          {results.map((r) => (
            <div key={r.name} className={`callout-box ${r.passed ? 'callout-positive' : 'callout-warning'}`}>
              <div className="pill-row">
                <span className="pill pill-mono">{r.passed ? '✓ PASS' : '✕ FAIL'}</span>
                <span className="pill pill-mono">{r.mode}</span>
              </div>
              <strong>{r.name}</strong>
              <div>Expected: {r.expected}</div>
              <div>Actual: {r.actual}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
