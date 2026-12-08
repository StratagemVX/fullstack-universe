'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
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
  const [workshopReturnStep, setWorkshopReturnStep] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('from') === 'workshop') {
      const s = Number(params.get('step'));
      setWorkshopReturnStep(Number.isInteger(s) && s >= 1 ? s : 10);
    }
  }, []);

  async function runSuite(injectFailure: boolean) {
    setRunning(true);
    const out: TestRunResult[] = [];

    // Arrange: Reset workshop to 1 seat
    await apiFetch('/api/v1/workshops/robotics/reset', { method: 'POST' });

    // Act: Attempt reservation (or deliberate expired session failure)
    const role = injectFailure ? 'expired' : 'student';
    const idemKey = `test-suite-${injectFailure ? 'fail' : 'pass'}-${Date.now()}`;
    const res = await apiFetch('/api/v1/workshops/robotics/reserve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idemKey },
      body: JSON.stringify({ demoRole: role, learnerLabel: 'test-runner' }),
    });
    const body = await res.json();
    const isFallback = body.mode === 'serverless-fallback';

    // Assert 1: Initial reservation
    out.push({
      name: 'BE-T04 Workshop Seat Reservation (1 -> 0)',
      mode: isFallback ? 'Fixture' : 'Live Execution',
      expected: 'HTTP 201 Created, seatsLeft === 0, reservationId present',
      actual: `HTTP ${res.status} (seatsLeft=${body.seatsLeft ?? 'n/a'}, id=${body.reservationId ?? 'none'})`,
      passed: res.status === 201 && body.seatsLeft === 0 && Boolean(body.reservationId),
    });

    // Act + Assert 2: Genuine Idempotency-Key Replay check
    if (!injectFailure) {
      const replay = await apiFetch('/api/v1/workshops/robotics/reserve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idemKey },
        body: JSON.stringify({ demoRole: 'student', learnerLabel: 'test-runner' }),
      });
      const replayBody = await replay.json();
      const replayHeader = replay.headers.get('idempotency-replayed');
      const sameId = Boolean(body.reservationId) && replayBody.reservationId === body.reservationId;

      out.push({
        name: 'BE-T04 Idempotency-Key Replay (Header + Stable ID + No Double Decrement)',
        mode: isFallback ? 'Fixture' : 'Live Execution',
        expected: `HTTP 201, Idempotency-Replayed: true, reservationId === ${body.reservationId}, seatsLeft === 0`,
        actual: `HTTP ${replay.status}, header=${replayHeader}, id=${replayBody.reservationId}, seatsLeft=${replayBody.seatsLeft}`,
        passed: replay.status === 201 && replayHeader === 'true' && sameId && replayBody.seatsLeft === 0,
      });
    }

    setResults(out);
    setRunning(false);
  }

  return (
    <div>
      {workshopReturnStep !== null && (
        <div className="callout-box callout-positive" style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <span>Verifying <strong>Robotics Workshop Trace (Step {workshopReturnStep})</strong></span>
          <Link href={`/fullstack?step=${workshopReturnStep}`} className="btn-paper btn-positive">
            ← Return to Workshop Step {workshopReturnStep}
          </Link>
        </div>
      )}

      <h1 className="editorial-h1">Testing Universe — Arrange · Act · Assert</h1>
      <p className="subtitle-text">
        Run real assertions against the Robotics Workshop API. Deliberately trigger a failing case (expired session `401`), inspect expected vs actual, then fix and rerun.
      </p>

      <div className="pill-row">
        <button type="button" className="btn-paper btn-positive" disabled={running} onClick={() => runSuite(false)}>
          ▶ Run Passing Suite (Happy + Replay Header + Stable ID)
        </button>
        <button type="button" className="btn-paper btn-danger" disabled={running} onClick={() => runSuite(true)}>
          ✕ Run Failing Fixture (Expired Session 401)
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
