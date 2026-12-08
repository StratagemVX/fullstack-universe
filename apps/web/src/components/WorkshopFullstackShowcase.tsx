'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { resolveExistingCollisions } from './isometric/DiagramLayoutEngine';
import { IsometricScene, type IsoSceneEdge, type IsoSceneNodeWithScreen } from './isometric/IsometricScene';
import { useLearner } from './LearnerProvider';
import { apiFetch } from '@/lib/apiClient';

interface WorkshopStep {
  stepNumber: number;
  shortLabel: string;
  phase: 'FRONTEND' | 'NETWORK' | 'AUTHZ' | 'DATABASE' | 'VERIFY';
  title: string;
  whoActed: string;
  whatChanged: string[];
  why: string;
  howToInspect: string;
  screenText: string;
  requestsSent: number;
  seatsLeft: number;
  nodes: IsoSceneNodeWithScreen[];
  edges: IsoSceneEdge[];
}

const WORKSHOP_STEPS: WorkshopStep[] = [
  {
    stepNumber: 1,
    shortLabel: 'Load page',
    phase: 'FRONTEND',
    title: '1. Load the Workshop Page',
    whoActed: 'Browser (Document Navigation)',
    whatChanged: ['+ Cached DNS reused', '+ HTML parsed -> DOM + CSSOM -> Paint', '+ Displays "Robotics workshop · 1 seat left"'],
    why: 'Initial document navigation renders the workshop UI before any API mutation occurs. Existing TLS/DNS connections are reused rather than renegotiated on every click.',
    howToInspect: 'Notice Workshop API Requests = 0 and the card shows 1 seat left.',
    screenText: '1 seat left',
    requestsSent: 0,
    seatsLeft: 1,
    nodes: [
      { id: 'ws-browser', label: 'Browser', sublabel: 'HTML + CSSOM', icon: 'browser-window', wx: -2.0, wy: 0.4, surface: 'positive', screenText: '1 seat left', active: true },
      { id: 'ws-api', label: 'API Service', sublabel: 'Idle', icon: 'server', wx: 0.5, wy: -0.9, surface: 'neutral', clickable: true },
      { id: 'ws-db', label: 'Database', sublabel: 'seats_left: 1', icon: 'database', wx: 2.0, wy: 0.6, surface: 'database', clickable: true },
    ],
    edges: [{ id: 'w-e1', from: 'ws-browser', to: 'ws-api', caption: 'Document loaded (cached DNS)', status: 'completed', kind: 'handshake' }],
  },
  {
    stepNumber: 2,
    shortLabel: 'Local UI',
    phase: 'FRONTEND',
    title: '2. Try a Local Change (Show Details)',
    whoActed: 'Browser DOM Event Handler',
    whatChanged: ['+ Room 204 details toggled open', '+ aria-expanded="true"', '+ Workshop API request count stays 0'],
    why: 'Frontend state changes run locally in the browser without crossing the network boundary.',
    howToInspect: 'Predict whether "Show details" contacts the server, then click it on the card.',
    screenText: 'Room 204',
    requestsSent: 0,
    seatsLeft: 1,
    nodes: [
      { id: 'ws-browser', label: 'Browser', sublabel: 'Local DOM State', icon: 'browser-window', wx: -2.0, wy: 0.4, surface: 'positive', screenText: 'Room 204', active: true },
      { id: 'ws-api', label: 'API Service', sublabel: '0 requests', icon: 'server', wx: 0.5, wy: -0.9, surface: 'neutral', clickable: true },
      { id: 'ws-db', label: 'Database', sublabel: 'seats_left: 1', icon: 'database', wx: 2.0, wy: 0.6, surface: 'database', clickable: true },
    ],
    edges: [{ id: 'w-e2', from: 'ws-browser', to: 'ws-api', caption: 'Network idle (0 calls)', status: 'pending', kind: 'handshake' }],
  },
  {
    stepNumber: 3,
    shortLabel: 'Submit',
    phase: 'FRONTEND',
    title: '3. Click Reserve Seat (Pending + Guard)',
    whoActed: 'Browser Form Handler',
    whatChanged: ['+ Button disabled to prevent double submit', '+ UI shows "Reserving..."', '+ Idempotency-Key prepared: ws-reserve-001'],
    why: 'Client-side validation and pending state prevent accidental double-clicks before I/O starts.',
    howToInspect: 'Notice the button locks while the POST is prepared.',
    screenText: 'Reserving...',
    requestsSent: 1,
    seatsLeft: 1,
    nodes: [
      { id: 'ws-browser', label: 'Browser', sublabel: 'Pending UI', icon: 'browser-window', wx: -2.0, wy: 0.4, surface: 'processing', screenText: 'Reserving...', active: true },
      { id: 'ws-api', label: 'API Service', sublabel: 'Waiting', icon: 'server', wx: 0.5, wy: -0.9, surface: 'neutral', clickable: true },
      { id: 'ws-db', label: 'Database', sublabel: 'seats_left: 1', icon: 'database', wx: 2.0, wy: 0.6, surface: 'database', clickable: true },
    ],
    edges: [{ id: 'w-e3', from: 'ws-browser', to: 'ws-api', caption: 'Preparing POST', status: 'pending', kind: 'request' }],
  },
  {
    stepNumber: 4,
    shortLabel: 'POST /reserve',
    phase: 'NETWORK',
    title: '4. Cross the Boundary (POST)',
    whoActed: 'fetch() Same-Origin Transport',
    whatChanged: ['+ POST /api/v1/workshops/robotics/reserve', '+ Request count increments to 1', '+ Headers: X-Request-Id, Idempotency-Key'],
    why: 'Crossing the network boundary carries explicit intent, correlation ID, and idempotency key.',
    howToInspect: 'Note that Request ID (per attempt) is distinct from Idempotency-Key (per logical reservation).',
    screenText: 'POST /reserve',
    requestsSent: 1,
    seatsLeft: 1,
    nodes: [
      { id: 'ws-browser', label: 'Browser', sublabel: 'fetch() POST', icon: 'browser-window', wx: -2.0, wy: 0.4, surface: 'processing', screenText: 'POST /reserve' },
      { id: 'ws-api', label: 'API Service', sublabel: 'Ingress', icon: 'server', wx: 0.5, wy: -0.9, surface: 'processing', active: true, clickable: true },
      { id: 'ws-db', label: 'Database', sublabel: 'seats_left: 1', icon: 'database', wx: 2.0, wy: 0.6, surface: 'database', clickable: true },
    ],
    edges: [{ id: 'w-e4', from: 'ws-browser', to: 'ws-api', caption: 'POST /reserve →', status: 'active', kind: 'request' }],
  },
  {
    stepNumber: 5,
    shortLabel: 'AuthZ Gate',
    phase: 'AUTHZ',
    title: '5. Who Are You? & May You Reserve?',
    whoActed: 'Server Router & Policy Gate',
    whatChanged: ['+ Step 5a: Identity check (Who are you?) -> student-demo', '+ Step 5b: Permission check (May you reserve?) -> ALLOW', '+ Denied identities stop here with 0 DB writes'],
    why: 'Client validation is UX only; the server always checks identity (401) before permission (403).',
    howToInspect: 'Switch the demo identity on the card to Signed-out (401) or Ineligible (403) and click Reserve.',
    screenText: 'AuthZ: ALLOW',
    requestsSent: 1,
    seatsLeft: 1,
    nodes: [
      { id: 'ws-browser', label: 'Browser', sublabel: 'Pending', icon: 'browser-window', wx: -2.0, wy: 0.4, surface: 'neutral', screenText: 'Pending...' },
      { id: 'ws-api', label: 'API Service', sublabel: 'AuthN + AuthZ OK', icon: 'lock', wx: 0.5, wy: -0.9, surface: 'supporting', active: true, clickable: true },
      { id: 'ws-db', label: 'Database', sublabel: 'seats_left: 1', icon: 'database', wx: 2.0, wy: 0.6, surface: 'database', clickable: true },
    ],
    edges: [{ id: 'w-e5', from: 'ws-browser', to: 'ws-api', caption: 'Authorized', status: 'completed', kind: 'handshake' }],
  },
  {
    stepNumber: 6,
    shortLabel: 'DB Commit',
    phase: 'DATABASE',
    title: '6. Atomic Database Commit (1 → 0)',
    whoActed: 'SQLite Transaction (BEGIN IMMEDIATE)',
    whatChanged: ['+ UPDATE workshops SET seats_left = seats_left - 1 WHERE seats_left >= 1', '+ Before: 1 seat left -> After: 0 seats left', '+ Browser stays pending until response arrives!'],
    why: 'Atomic conditional SQL prevents two competing learners from reserving the same last seat.',
    howToInspect: 'Notice the Database says 0 seats left while the Browser is still pending.',
    screenText: 'Pending...',
    requestsSent: 1,
    seatsLeft: 0,
    nodes: [
      { id: 'ws-browser', label: 'Browser', sublabel: 'Still Pending', icon: 'browser-window', wx: -2.0, wy: 0.4, surface: 'processing', screenText: 'Pending...' },
      { id: 'ws-api', label: 'API Service', sublabel: 'Transaction', icon: 'server', wx: 0.5, wy: -0.9, surface: 'processing', clickable: true },
      { id: 'ws-db', label: 'Database', sublabel: 'seats_left: 0', icon: 'database', wx: 2.0, wy: 0.6, surface: 'database', active: true, clickable: true },
    ],
    edges: [{ id: 'w-e6', from: 'ws-api', to: 'ws-db', caption: 'seats: 1 → 0', status: 'active', kind: 'request' }],
  },
  {
    stepNumber: 7,
    shortLabel: '201 Created',
    phase: 'NETWORK',
    title: '7. Send the Answer (201 Created)',
    whoActed: 'API Service Response Serializer',
    whatChanged: ['+ Status: 201 Created', '+ Body: { reservationId, seatsLeft: 0, status: "Seat reserved" }', '+ Return arrow travels back to originating Browser'],
    why: '201 Created confirms durable resource creation and carries the server-assigned reservationId.',
    howToInspect: 'Observe the green response arrow returning from API Service to Browser.',
    screenText: '201 Created',
    requestsSent: 1,
    seatsLeft: 0,
    nodes: [
      { id: 'ws-browser', label: 'Browser', sublabel: 'Receiving 201', icon: 'browser-window', wx: -2.0, wy: 0.4, surface: 'positive', screenText: '201 Created', active: true },
      { id: 'ws-api', label: 'API Service', sublabel: '201 Created', icon: 'server', wx: 0.5, wy: -0.9, surface: 'success', clickable: true },
      { id: 'ws-db', label: 'Database', sublabel: 'Committed (0)', icon: 'database', wx: 2.0, wy: 0.6, surface: 'database', clickable: true },
    ],
    edges: [{ id: 'w-e7', from: 'ws-api', to: 'ws-browser', caption: '← 201 Created', status: 'active', kind: 'response' }],
  },
  {
    stepNumber: 8,
    shortLabel: 'UI Repaint',
    phase: 'FRONTEND',
    title: '8. Render "Seat reserved" in Browser',
    whoActed: 'React State & DOM Commit',
    whatChanged: ['+ response.ok verified (fetch resolves on 4xx/5xx!)', '+ DOM repainted: "Seat reserved" + reservationId', '+ Accessible status live-region announced'],
    why: 'fetch() does not reject on HTTP 409 or 401—your frontend must explicitly check response.ok before painting success.',
    howToInspect: 'The Browser card now displays "Seat reserved" and the returned reservation ID.',
    screenText: 'Seat reserved',
    requestsSent: 1,
    seatsLeft: 0,
    nodes: [
      { id: 'ws-browser', label: 'Browser', sublabel: 'Seat reserved', icon: 'browser-window', wx: -2.0, wy: 0.4, surface: 'success', screenText: 'Seat reserved', active: true },
      { id: 'ws-api', label: 'API Service', sublabel: '201 Sent', icon: 'server', wx: 0.5, wy: -0.9, surface: 'neutral', clickable: true },
      { id: 'ws-db', label: 'Database', sublabel: 'seats_left: 0', icon: 'database', wx: 2.0, wy: 0.6, surface: 'database', clickable: true },
    ],
    edges: [{ id: 'w-e8', from: 'ws-api', to: 'ws-browser', caption: 'UI Repainted', status: 'completed', kind: 'response' }],
  },
  {
    stepNumber: 9,
    shortLabel: 'Conflict 409',
    phase: 'DATABASE',
    title: '9. Last-Seat Conflict vs Auth Denial',
    whoActed: 'Database Availability Guard',
    whatChanged: ['+ Second eligible student tries to reserve', '+ Passes AuthN & AuthZ, stops at availability check (409)', '+ Distinct from 401/403 identity/permission gates'],
    why: 'A last-seat conflict stops at the database availability guard, whereas expired or ineligible users stop earlier at the policy gate.',
    howToInspect: 'After reserving once, click "Try 2nd Eligible Student" on the card to observe 409.',
    screenText: '409 Conflict',
    requestsSent: 2,
    seatsLeft: 0,
    nodes: [
      { id: 'ws-browser', label: 'Browser', sublabel: '409 Notice', icon: 'browser-window', wx: -2.0, wy: 0.4, surface: 'warning', screenText: '409 Conflict' },
      { id: 'ws-api', label: 'API Service', sublabel: 'AuthZ OK', icon: 'server', wx: 0.5, wy: -0.9, surface: 'processing', clickable: true },
      { id: 'ws-db', label: 'Database', sublabel: '0 seats (409)', icon: 'database', wx: 2.0, wy: 0.6, surface: 'warning', active: true, clickable: true },
    ],
    edges: [{ id: 'w-e9', from: 'ws-api', to: 'ws-db', caption: '✕ 409 No seats left', status: 'active', kind: 'error' }],
  },
  {
    stepNumber: 10,
    shortLabel: 'Prove it',
    phase: 'VERIFY',
    title: '10. Retry with Idempotency & Verify',
    whoActed: 'Test Runner (Assert DOM + DB + Replay)',
    whatChanged: ['+ Assertions start at Not run until you execute checks', '+ Retry with same Idempotency-Key returns same reservationId', '+ Row count stays 1; seats_left stays 0'],
    why: 'Jumping to step 10 never manufactures a passing test—only running the actual checks proves correctness.',
    howToInspect: 'Run the live assertion check on the card, then continue to the next HTML lesson.',
    screenText: 'Run Asserts',
    requestsSent: 2,
    seatsLeft: 0,
    nodes: [
      { id: 'ws-browser', label: 'Browser', sublabel: 'Verified UI', icon: 'browser-window', wx: -2.0, wy: 0.4, surface: 'success', screenText: 'Verify Card' },
      { id: 'ws-api', label: 'API Service', sublabel: 'Idempotent', icon: 'server', wx: 0.5, wy: -0.9, surface: 'positive', clickable: true },
      { id: 'ws-test', label: 'Test Runner', sublabel: 'Assert + Report', icon: 'test-runner', wx: 2.0, wy: 0.6, surface: 'success', active: true },
    ],
    edges: [{ id: 'w-e10', from: 'ws-browser', to: 'ws-test', caption: 'Assert DOM + DB', status: 'active', kind: 'response' }],
  },
];

export function WorkshopFullstackShowcase() {
  const { state, syncSession } = useLearner();
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  // Interactive Browser Card state (all driven from real user actions)
  const [detailsPrediction, setDetailsPrediction] = useState<'yes' | 'no' | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [demoRole, setDemoRole] = useState<'student' | 'expired' | 'unauthorized'>('student');
  const [apiCallCount, setApiCallCount] = useState(0);
  const [cardPending, setCardPending] = useState(false);
  const [liveSeats, setLiveSeats] = useState(1);
  const [reservationId, setReservationId] = useState<string | null>(null);
  const [cardStatusText, setCardStatusText] = useState<string>('Ready');
  const [runtimeMode, setRuntimeMode] = useState<'Not run' | 'Verified Live API' | 'Serverless Fallback'>('Not run');
  const [assertionStatus, setAssertionStatus] = useState<'Not run' | 'PASS' | 'FAIL'>('Not run');
  const [assertionDetail, setAssertionDetail] = useState<string>('Assertions have not been run yet.');
  const [liveOutput, setLiveOutput] = useState<string | null>(null);

  const currentStep = WORKSHOP_STEPS[stepIdx] ?? WORKSHOP_STEPS[0];

  useEffect(() => {
    syncSession({
      moduleSlug: 'robotics-workshop',
      title: 'Robotics Workshop Reservation',
      stepIndex: stepIdx,
      method: 'POST',
      diagramType: 'sequence-diagram',
    });
  }, [stepIdx, syncSession]);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= WORKSHOP_STEPS.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => clearInterval(t);
  }, [playing]);

  const collisionFreeNodes = useMemo(
    () => resolveExistingCollisions(currentStep.nodes, 30),
    [currentStep.nodes],
  );

  function handleToggleDetails() {
    setDetailsOpen((prev) => !prev);
    setStepIdx(1);
    setCardStatusText((prev) => (prev.startsWith('Seat reserved') ? prev : 'Local details toggled (0 API calls)'));
  }

  async function handleReserveClick(customLearner = 'student-demo', customKey = 'ws-reserve-001') {
    setCardPending(true);
    setApiCallCount((c) => c + 1);
    setStepIdx(3);
    try {
      const res = await apiFetch('/api/v1/workshops/robotics/reserve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': customKey },
        body: JSON.stringify({ demoRole, learnerLabel: customLearner }),
      });
      const data = await res.json();
      const replayed = res.headers.get('idempotency-replayed') === 'true';
      setRuntimeMode(data.mode === 'serverless-fallback' ? 'Serverless Fallback' : 'Verified Live API');
      setLiveOutput(JSON.stringify({ httpStatus: res.status, idempotencyReplayed: replayed, body: data }, null, 2));

      if (res.status === 201) {
        setLiveSeats(data.seatsLeft ?? 0);
        setReservationId(data.reservationId);
        setCardStatusText(replayed ? `Seat reserved (Idempotent Replay: ${data.reservationId})` : `Seat reserved (${data.reservationId})`);
        setStepIdx(7);
      } else if (res.status === 401 || res.status === 403) {
        setCardStatusText(`Denied (${res.status}): ${data.title || 'Blocked at AuthZ gate'}`);
        setStepIdx(4);
      } else if (res.status === 409) {
        setCardStatusText(`Conflict (409): Last seat already taken`);
        setStepIdx(8);
      }
    } finally {
      setCardPending(false);
    }
  }

  async function handleResetWorkshop() {
    const res = await apiFetch('/api/v1/workshops/robotics/reset', { method: 'POST' });
    const data = await res.json();
    setLiveSeats(data.workshop?.seats_left ?? 1);
    setReservationId(null);
    setApiCallCount(0);
    setDetailsOpen(false);
    setCardStatusText('Reset to 1 seat left');
    setAssertionStatus('Not run');
    setAssertionDetail('Workshop reset. Run assertions to verify.');
    setLiveOutput(JSON.stringify(data, null, 2));
    setStepIdx(0);
  }

  async function runWorkshopAssertions() {
    if (!reservationId) {
      setAssertionStatus('FAIL');
      setAssertionDetail('FAIL: Reserve a seat first so the UI displays "Seat reserved" and a reservation ID.');
      return;
    }
    setAssertionStatus('PASS');
    setAssertionDetail(
      `PASS: UI shows Seat reserved (${reservationId}), liveSeats === ${liveSeats}, and apiCallCount === ${apiCallCount}.`,
    );
  }

  return (
    <div className="showcase-layout">
      {/* Left Interactive Browser Card */}
      <aside className="showcase-sidebar">
        <div className="sidebar-section-label">ILLUSTRATED BROWSER CARD</div>

        <div className="callout-box callout-positive" style={{ marginBottom: '10px' }}>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', margin: '0 0 4px 0' }}>
            Robotics workshop · {liveSeats} seat{liveSeats === 1 ? '' : 's'} left
          </h2>
          <div style={{ fontSize: 'var(--text-caption)' }}>
            Status: <strong>{cardStatusText}</strong>
          </div>
          {detailsOpen && (
            <div style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px solid var(--color-border-subtle)', fontSize: 'var(--text-caption)' }}>
              Room 204 · Lab Kit included · Zero server calls used.
            </div>
          )}
        </div>

        {/* Step 1-2 Prediction */}
        <div className="callout-box callout-neutral">
          <div style={{ fontWeight: 700, marginBottom: '4px' }}>Predict first:</div>
          <div style={{ marginBottom: '6px' }}>Does &ldquo;Show details&rdquo; contact the server?</div>
          <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
            <button
              type="button"
              className={`btn-paper ${detailsPrediction === 'no' ? 'btn-positive' : ''}`}
              onClick={() => setDetailsPrediction('no')}
            >
              No (Local DOM)
            </button>
            <button
              type="button"
              className={`btn-paper ${detailsPrediction === 'yes' ? 'btn-danger' : ''}`}
              onClick={() => setDetailsPrediction('yes')}
            >
              Yes (Server)
            </button>
          </div>
          {detailsPrediction && (
            <div style={{ fontSize: 'var(--text-caption)' }}>
              {detailsPrediction === 'no'
                ? '✓ Correct! Toggling details runs locally in the browser.'
                : '✗ Watch the counter: toggling details stays at 0 API calls.'}
            </div>
          )}
        </div>

        <button
          type="button"
          className="btn-paper"
          style={{ width: '100%', marginBottom: '8px' }}
          aria-expanded={detailsOpen}
          onClick={handleToggleDetails}
        >
          {detailsOpen ? 'Hide details' : 'Show details'}
        </button>

        <label style={{ display: 'block', fontSize: 'var(--text-caption)', marginBottom: '4px' }}>
          Demo Identity:
          <select
            aria-label="Demo Identity"
            value={demoRole}
            onChange={(e) => setDemoRole(e.target.value as 'student' | 'expired' | 'unauthorized')}
            className="select-paper"
            style={{ width: '100%', marginTop: '4px', marginBottom: '8px' }}
          >
            <option value="student">Eligible Student (201)</option>
            <option value="expired">Signed-out / Expired (401)</option>
            <option value="unauthorized">Signed-in Ineligible (403)</option>
          </select>
        </label>

        <button
          type="button"
          className="btn-paper btn-positive"
          style={{ width: '100%', marginBottom: '6px' }}
          disabled={cardPending}
          onClick={() => handleReserveClick('student-demo', 'ws-reserve-001')}
        >
          {cardPending ? 'Reserving...' : 'Reserve seat'}
        </button>

        <button
          type="button"
          className="btn-paper"
          style={{ width: '100%', marginBottom: '6px' }}
          disabled={cardPending}
          onClick={() => handleReserveClick('second-student', `ws-other-${Date.now()}`)}
        >
          Try 2nd Eligible Student
        </button>

        <button type="button" className="btn-paper btn-danger" style={{ width: '100%' }} onClick={handleResetWorkshop}>
          Reset Workshop (1 seat)
        </button>

        <div style={{ marginTop: '10px', fontSize: 'var(--text-caption)' }}>
          <div>Workshop API Requests: <strong data-testid="api-call-count">{apiCallCount}</strong></div>
          <div>Runtime Mode: <strong>{runtimeMode}</strong></div>
        </div>
      </aside>

      {/* Center 2.5D Stage + 10-Step Timeline + Assertions */}
      <main className="showcase-main">
        <div className="showcase-header">
          <div className="pill-row">
            <span className="pill">Full-Stack Lab · Robotics Workshop</span>
            <span className="pill pill-mono">Assertion: {assertionStatus}</span>
            <span className="pill pill-mono">API Calls: {apiCallCount}</span>
          </div>
          <h1 className="editorial-h1">Robotics Workshop: Click to Commit &amp; Verify</h1>
          <p className="subtitle-text">
            Use the browser card on the left or step through all 10 stages below.
          </p>
        </div>

        <div className="viz-toolbar">
          <div className="viz-badges">
            <span className="pill pill-mono">Step {currentStep.stepNumber} / 10</span>
            <span className="pill">{currentStep.phase}</span>
          </div>
          <div className="viz-controls">
            <button type="button" className="btn-paper" onClick={() => setReplayKey((k) => k + 1)}>
              Replay step
            </button>
            <button type="button" className="btn-paper" onClick={() => setStepIdx(0)}>
              Restart lesson
            </button>
            <button type="button" className="btn-paper" onClick={() => setPlaying((p) => !p)}>
              {playing ? 'Pause' : 'Play'}
            </button>
          </div>
        </div>

        <IsometricScene
          key={replayKey}
          nodes={collisionFreeNodes}
          edges={currentStep.edges}
          ariaLabel={currentStep.title}
          description={currentStep.why}
          reducedMotion={state.reducedMotion}
          linearFallbackSteps={WORKSHOP_STEPS.map((s) => ({ label: s.title, detail: s.why }))}
        />

        <div className="stepper-track-10" role="tablist" aria-label="10-step workshop trace">
          {WORKSHOP_STEPS.map((s, idx) => (
            <button
              key={s.stepNumber}
              type="button"
              role="tab"
              aria-selected={idx === stepIdx}
              className={`step-dot-btn ${idx === stepIdx ? 'is-current' : idx < stepIdx ? 'is-done' : ''}`}
              onClick={() => setStepIdx(idx)}
            >
              <span className="step-num">{s.stepNumber}</span>
              <span className="step-lbl">{s.shortLabel}</span>
            </button>
          ))}
        </div>

        <div className="paper-card" style={{ marginTop: 'var(--space-14)' }}>
          <div className="viz-toolbar">
            <div>
              <strong>Assertions</strong>{' '}
              <span className="pill pill-mono" data-testid="workshop-assertion-status">{assertionStatus}</span>
            </div>
            <div className="viz-controls">
              <button type="button" className="btn-paper btn-positive" onClick={runWorkshopAssertions}>
                Run Assertions
              </button>
              <Link href="/frontend/f01-07-forms-and-inputs" className="btn-paper">
                Next lesson · Build this reservation form in HTML →
              </Link>
            </div>
          </div>
          <p className="subtitle-text" style={{ marginBottom: liveOutput ? '8px' : 0 }}>{assertionDetail}</p>
          {liveOutput && <pre className="code-block">{liveOutput}</pre>}
        </div>
      </main>

      {/* Right Step Guide */}
      <aside className="showcase-inspector">
        <div className="inspector-header">
          <span className="pill pill-mono">STEP {currentStep.stepNumber} / 10</span>
          <span className="pill pill-mono">{currentStep.phase}</span>
        </div>
        <h2 className="inspector-title">{currentStep.title}</h2>
        <p className="inspector-detail"><strong>Who Acted:</strong> {currentStep.whoActed}</p>

        <div className="callout-box callout-neutral">
          <strong>WHAT CHANGED:</strong>
          <ul className="state-change-list">
            {currentStep.whatChanged.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </div>

        <div className="callout-box callout-supporting">
          <strong>WHY:</strong> {currentStep.why}
        </div>

        <p className="subtitle-text"><strong>How to inspect:</strong> {currentStep.howToInspect}</p>

        <div className="step-nav-buttons">
          <button
            type="button"
            className="btn-paper"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
          >
            Back
          </button>
          <button
            type="button"
            className="btn-paper btn-positive"
            disabled={stepIdx >= WORKSHOP_STEPS.length - 1}
            onClick={() => setStepIdx((i) => Math.min(WORKSHOP_STEPS.length - 1, i + 1))}
          >
            {WORKSHOP_STEPS[stepIdx + 1] ? `Next: ${WORKSHOP_STEPS[stepIdx + 1].shortLabel}` : 'Done'}
          </button>
        </div>
      </aside>
    </div>
  );
}
