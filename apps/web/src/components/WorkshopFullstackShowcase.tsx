'use client';

import React, { useMemo, useState } from 'react';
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
  browserHtml: string;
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
    howToInspect: 'Notice Requests Sent = 0 API mutations and the Browser screen shows 1 seat left.',
    screenText: '1 seat left',
    browserHtml: 'Robotics workshop · 1 seat left\n[Reserve seat]',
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
    title: '2. Try a Local Change (Details Toggle)',
    whoActed: 'Browser DOM Event Handler',
    whatChanged: ['+ Details panel toggled open', '+ aria-expanded="true"', '+ Network request counter stays 0'],
    why: 'Frontend state changes run locally in the browser without crossing the network boundary.',
    howToInspect: 'Verify Requests Sent remains 0 while the DOM details panel visibly updates.',
    screenText: 'Details open',
    browserHtml: 'Robotics workshop · 1 seat left\nDetails: Room 204 · Lab Kit included\n[Reserve seat]',
    requestsSent: 0,
    seatsLeft: 1,
    nodes: [
      { id: 'ws-browser', label: 'Browser', sublabel: 'Local DOM State', icon: 'browser-window', wx: -2.0, wy: 0.4, surface: 'positive', screenText: 'Details open', active: true },
      { id: 'ws-api', label: 'API Service', sublabel: '0 requests', icon: 'server', wx: 0.5, wy: -0.9, surface: 'neutral', clickable: true },
      { id: 'ws-db', label: 'Database', sublabel: 'seats_left: 1', icon: 'database', wx: 2.0, wy: 0.6, surface: 'database', clickable: true },
    ],
    edges: [{ id: 'w-e2', from: 'ws-browser', to: 'ws-api', caption: 'Network idle (0 calls)', status: 'pending', kind: 'handshake' }],
  },
  {
    stepNumber: 3,
    shortLabel: 'Submit',
    phase: 'FRONTEND',
    title: '3. Click Reserve (Pending + Guard)',
    whoActed: 'Browser Form Handler',
    whatChanged: ['+ Button disabled to prevent double submit', '+ UI shows "Reserving..."', '+ Idempotency-Key generated: ws-reserve-001'],
    why: 'Client-side validation and pending state prevent accidental double-clicks before I/O starts.',
    howToInspect: 'Check that the button is locked while the request is prepared.',
    screenText: 'Reserving...',
    browserHtml: 'Robotics workshop · 1 seat left\nStatus: Pending...\n[Reserving... (disabled)]',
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
    whatChanged: ['+ POST /api/v1/workshops/robotics/reserve', '+ Headers: X-Request-Id, Idempotency-Key (redacted auth)', '+ Same-origin baseline (no CORS preflight needed)'],
    why: 'Crossing the network boundary carries explicit intent, correlation ID, and idempotency key.',
    howToInspect: 'Note that Request ID (per attempt) is distinct from Idempotency-Key (per logical reservation).',
    screenText: 'POST /reserve',
    browserHtml: 'POST /api/v1/workshops/robotics/reserve\nIdempotency-Key: ws-reserve-001',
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
    title: '5. Identify & Authorize',
    whoActed: 'Server Router & Policy Gate',
    whatChanged: ['+ Principal: student-demo (explicit demo identity)', '+ Permission: workshop:reserve -> ALLOW', '+ Input schema validated on server'],
    why: 'Client validation is UX only; the server always re-authenticates and re-authorizes before writing.',
    howToInspect: 'Try Expired (401) or Unauthorized (403) in Step 9 to see how different gates fail.',
    screenText: 'AuthZ: ALLOW',
    browserHtml: 'Waiting for server decision...\nPrincipal: student-demo -> ALLOW',
    requestsSent: 1,
    seatsLeft: 1,
    nodes: [
      { id: 'ws-browser', label: 'Browser', sublabel: 'Waiting', icon: 'browser-window', wx: -2.0, wy: 0.4, surface: 'neutral', screenText: 'Waiting...' },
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
    whatChanged: ['+ UPDATE workshops SET seats_left = seats_left - 1 WHERE seats_left >= 1', '+ Before: 1 seat left -> After: 0 seats left', '+ Reservation row inserted atomically'],
    why: 'Atomic conditional SQL prevents two competing learners from reserving the same last seat.',
    howToInspect: 'Notice seats_left transitions from 1 to 0 inside one ACID transaction.',
    screenText: 'Committing...',
    browserHtml: 'Server committing transaction...\nseats_left: 1 -> 0',
    requestsSent: 1,
    seatsLeft: 0,
    nodes: [
      { id: 'ws-browser', label: 'Browser', sublabel: 'Waiting', icon: 'browser-window', wx: -2.0, wy: 0.4, surface: 'neutral', screenText: 'Waiting...' },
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
    browserHtml: 'HTTP 201 Created\n{ "status": "Seat reserved", "seatsLeft": 0 }',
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
    howToInspect: 'Look at the Browser screen illustration: it now visibly displays "Seat reserved".',
    screenText: 'Seat reserved',
    browserHtml: 'Robotics workshop · 0 seats left\n✓ Seat reserved (ID: res_demo_01)',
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
    shortLabel: 'Recover',
    phase: 'AUTHZ',
    title: '9. Recover from Failure Fixtures',
    whoActed: 'Policy Gate / Database Constraint',
    whatChanged: ['+ Expired session -> 401 (no DB write)', '+ Insufficient permission -> 403 (no DB write)', '+ Second student -> 409 Last-seat conflict (count stays 0)'],
    why: 'Failure paths must stop at the exact responsible boundary without corrupting stored state.',
    howToInspect: 'Use the Live Workshop Runner below to trigger 401, 403, and 409 and reset cleanly.',
    screenText: '409 Conflict',
    browserHtml: 'Failure Fixture: 409 Last-seat conflict\nDatabase unchanged. Retry with Reset.',
    requestsSent: 2,
    seatsLeft: 0,
    nodes: [
      { id: 'ws-browser', label: 'Browser', sublabel: 'Error Banner', icon: 'browser-window', wx: -2.0, wy: 0.4, surface: 'warning', screenText: '409 Conflict', active: true },
      { id: 'ws-api', label: 'API Service', sublabel: 'Blocked at Gate', icon: 'lock', wx: 0.5, wy: -0.9, surface: 'warning', clickable: true },
      { id: 'ws-db', label: 'Database', sublabel: 'Intact (0)', icon: 'database', wx: 2.0, wy: 0.6, surface: 'database', clickable: true },
    ],
    edges: [{ id: 'w-e9', from: 'ws-browser', to: 'ws-api', caption: '✕ 409 / 403 / 401', status: 'active', kind: 'error' }],
  },
  {
    stepNumber: 10,
    shortLabel: 'Prove it',
    phase: 'VERIFY',
    title: '10. Prove It with Real Assertions',
    whoActed: 'Test Runner (Assert DOM + DB + Replay)',
    whatChanged: ['+ Assert UI shows "Seat reserved"', '+ Assert DB seats_left === 0', '+ Assert retry with same Idempotency-Key creates 0 extra rows'],
    why: 'Only verified assertions against rendered DOM, HTTP status, and persisted rows prove the feature works.',
    howToInspect: 'Run the live reservation below, test a failure fixture, and verify idempotency replay.',
    screenText: 'All Asserts OK',
    browserHtml: 'Verified: UI + 201 Created + DB(0) + Idempotent Replay',
    requestsSent: 2,
    seatsLeft: 0,
    nodes: [
      { id: 'ws-browser', label: 'Browser', sublabel: 'Verified UI', icon: 'browser-window', wx: -2.0, wy: 0.4, surface: 'success', screenText: 'Asserts OK' },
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
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [liveOutput, setLiveOutput] = useState<string | null>(null);
  const [liveSeats, setLiveSeats] = useState<number>(1);
  const [liveMode, setLiveMode] = useState<string>('Ready');

  const currentStep = WORKSHOP_STEPS[stepIdx] ?? WORKSHOP_STEPS[0];

  React.useEffect(() => {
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

  async function runLiveReserve(demoRole: 'student' | 'expired' | 'unauthorized', idempotencyKey?: string) {
    setLiveMode('Running...');
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;
    const res = await apiFetch('/api/v1/workshops/robotics/reserve', {
      method: 'POST',
      headers,
      body: JSON.stringify({ demoRole, learnerLabel: 'student-demo' }),
    });
    const data = await res.json();
    if (typeof data.seatsLeft === 'number') setLiveSeats(data.seatsLeft);
    setLiveMode(data.mode === 'serverless-fallback' ? 'Serverless Fallback' : 'Verified Live API');
    setLiveOutput(
      JSON.stringify(
        {
          httpStatus: res.status,
          idempotencyReplayed: res.headers.get('idempotency-replayed') === 'true',
          body: data,
        },
        null,
        2,
      ),
    );
    syncSession({
      moduleSlug: 'robotics-workshop',
      title: 'Robotics Workshop Reservation',
      stepIndex: stepIdx,
      method: 'POST',
      diagramType: 'sequence-diagram',
    });
  }

  async function resetWorkshop() {
    const res = await apiFetch('/api/v1/workshops/robotics/reset', { method: 'POST' });
    const data = await res.json();
    setLiveSeats(data.workshop?.seats_left ?? 1);
    setLiveMode(data.mode === 'serverless-fallback' ? 'Serverless Fallback' : 'Verified Live API');
    setLiveOutput(JSON.stringify(data, null, 2));
  }

  return (
    <div>
      {/* Three Equal Learning Entry Points */}
      <section className="cards-grid" style={{ marginBottom: 'var(--space-14)' }} aria-label="Choose your learning path">
        <Link href="/frontend" className="paper-card">
          <span className="pill">120 Modules · F01–F12</span>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>Frontend Path</h2>
          <p className="subtitle-text">What happens in your browser: HTML, CSS, JS, React, State, A11y &amp; Testing.</p>
          <span className="btn-paper btn-positive">Open Frontend Path →</span>
        </Link>
        <Link href="/backend" className="paper-card">
          <span className="pill">120 Modules · B01–B12</span>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>Backend Path</h2>
          <p className="subtitle-text">What happens on the server: REST, SQLite ACID, AuthZ, Protocols &amp; Ops.</p>
          <span className="btn-paper btn-positive">Open Backend Path →</span>
        </Link>
        <Link href="/fullstack" className="paper-card">
          <span className="pill pill-progress">Integrated Lab</span>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>Full-Stack Lab</h2>
          <p className="subtitle-text">Follow both sides of one trace from UI click to SQLite commit and test assertion.</p>
          <span className="btn-paper btn-positive">Open Full-Stack Lab →</span>
        </Link>
      </section>

      <div className="showcase-layout">
        <aside className="showcase-sidebar">
          <div className="sidebar-section-label">INTEGRATED SCENARIO</div>
          <p className="subtitle-text">
            <strong>Robotics workshop · {liveSeats} seat{liveSeats === 1 ? '' : 's'} left</strong>
          </p>
          <button
            type="button"
            className="btn-paper"
            style={{ width: '100%', marginBottom: '8px' }}
            aria-expanded={detailsOpen}
            onClick={() => setDetailsOpen((d) => !d)}
          >
            {detailsOpen ? 'Hide Details (0 requests)' : 'Show Details (0 requests)'}
          </button>
          {detailsOpen && (
            <div className="callout-box callout-supporting">
              Local DOM toggle updated with <strong>0 network calls</strong>. Room 204 · Synthetic Demo Identity: <code>student-demo</code>.
            </div>
          )}

          <div className="sidebar-links">
            <Link href="/frontend" className="sidebar-link-item">Frontend Roadmap (120) →</Link>
            <Link href="/backend" className="sidebar-link-item">Backend Roadmap (120) →</Link>
            <Link href="/labs/testing" className="sidebar-link-item">Testing Universe Lab →</Link>
            <Link href="/labs/security" className="sidebar-link-item">Security Universe Lab →</Link>
            <Link href="/projects" className="sidebar-link-item">24 Track Capstones →</Link>
          </div>
        </aside>

        <main className="showcase-main">
          <div className="showcase-header">
            <div className="pill-row">
              <span className="pill">Full-Stack Observable Trace</span>
              <span className="pill pill-mono">Mode: Simulation + Live Fixture</span>
              <span className="pill pill-mono">Requests: {currentStep.requestsSent}</span>
              <span className="pill pill-mono">Seats Left: {currentStep.seatsLeft}</span>
            </div>
            <h1 className="editorial-h1">Send My First Request: Robotics Workshop Reservation</h1>
            <p className="subtitle-text">
              Trace one real interaction from browser click to API boundary, auth gate, SQLite commit, DOM repaint, and test assertion.
            </p>
          </div>

          <div className="viz-toolbar">
            <div className="viz-badges">
              <span className="pill pill-mono">Step {currentStep.stepNumber} / 10</span>
              <span className="pill">{currentStep.phase}</span>
            </div>
            <div className="viz-controls">
              <button type="button" className="btn-paper" onClick={() => setStepIdx(0)}>
                Replay
              </button>
              <button type="button" className="btn-paper" onClick={() => setPlaying((p) => !p)}>
                {playing ? 'Pause' : 'Play'}
              </button>
            </div>
          </div>

          <IsometricScene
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

          {/* Interactive Live Workshop Runner */}
          <div className="paper-card" style={{ marginTop: 'var(--space-14)' }}>
            <div className="viz-toolbar">
              <div>
                <strong>Live Workshop Fixture Runner</strong>{' '}
                <span className="pill pill-mono">{liveMode}</span>{' '}
                <span className="pill pill-mono">Live Seats: {liveSeats}</span>
              </div>
              <div className="viz-controls">
                <button type="button" className="btn-paper btn-positive" onClick={() => runLiveReserve('student', 'ws-reserve-001')}>
                  Reserve Seat (201 / Replay)
                </button>
                <button type="button" className="btn-paper" onClick={() => runLiveReserve('expired')}>
                  Expired Session (401)
                </button>
                <button type="button" className="btn-paper" onClick={() => runLiveReserve('unauthorized')}>
                  Denied Role (403)
                </button>
                <button type="button" className="btn-paper btn-danger" onClick={resetWorkshop}>
                  Reset Seat (1)
                </button>
              </div>
            </div>
            {liveOutput && <pre className="code-block">{liveOutput}</pre>}
          </div>
        </main>

        <aside className="showcase-inspector">
          <div className="inspector-header">
            <span className="pill pill-mono">STEP {currentStep.stepNumber} / 10</span>
            <span className="pill pill-mono">{currentStep.phase}</span>
          </div>
          <h2 className="inspector-title">{currentStep.title}</h2>
          <p className="inspector-detail"><strong>Who Acted:</strong> {currentStep.whoActed}</p>

          <div className="callout-box callout-positive">
            <strong>BROWSER SCREEN:</strong>
            <pre className="code-block" style={{ marginTop: '6px' }}>{currentStep.browserHtml}</pre>
          </div>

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
    </div>
  );
}
