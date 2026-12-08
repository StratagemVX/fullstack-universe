'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CURRICULUM_MANIFEST, getModuleBySlug } from '@api-universe/curriculum';
import { apiFetch } from '@/lib/apiClient';
import { loadSessionSync, type SessionSyncState } from '@/lib/storage';
import { useLearner } from './LearnerProvider';

export function HomeOrientation() {
  const { state } = useLearner();
  const [resumeSync, setResumeSync] = useState<SessionSyncState | null>(null);

  // Two-click orientation state
  const [localPrediction, setLocalPrediction] = useState<'local' | 'server' | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const [reservePrediction, setReservePrediction] = useState<'browser' | 'server' | null>(null);
  const [reserveStatus, setReserveStatus] = useState<'idle' | 'pending' | 'reserved' | 'error'>('idle');
  const [seatsLeft, setSeatsLeft] = useState(1);
  const [workshopRequests, setWorkshopRequests] = useState(0);
  const [reservationId, setReservationId] = useState<string | null>(null);
  const [runtimeMode, setRuntimeMode] = useState<'Not run' | 'Express + SQLite' | 'Serverless Fixture'>('Not run');

  useEffect(() => {
    setResumeSync(loadSessionSync());
  }, []);

  const resumeHref = (() => {
    if (!resumeSync) return '/fullstack';
    if (resumeSync.moduleSlug === 'robotics-workshop') return `/fullstack?step=${resumeSync.stepIndex + 1}`;
    const mod = getModuleBySlug(resumeSync.moduleSlug);
    if (mod) return `/${mod.path}/${mod.slug}?step=${resumeSync.stepIndex + 1}`;
    return '/fullstack';
  })();

  const isReturning = Boolean(resumeSync) || state.visitedModules.length > 0;

  function handleShowDetails() {
    setDetailsOpen((prev) => !prev);
  }

  async function handleReserveSeat() {
    if (reserveStatus === 'pending' || seatsLeft <= 0) return;
    setReserveStatus('pending');
    try {
      await apiFetch('/api/v1/workshops/robotics/reset', { method: 'POST' });
      setWorkshopRequests((n) => n + 1);
      const res = await apiFetch('/api/v1/workshops/robotics/reserve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': 'home-orientation-001',
        },
        body: JSON.stringify({ demoRole: 'student', learnerLabel: 'first-click-learner' }),
      });
      const body = await res.json();
      setRuntimeMode(body.mode === 'serverless-fallback' ? 'Serverless Fixture' : 'Express + SQLite');
      if (res.status === 201) {
        setSeatsLeft(body.seatsLeft ?? 0);
        setReservationId(body.reservation?.id ?? 'res-001');
        setReserveStatus('reserved');
      } else {
        setReserveStatus('error');
      }
    } catch {
      setReserveStatus('error');
    }
  }

  async function handleResetOrientation() {
    await apiFetch('/api/v1/workshops/robotics/reset', { method: 'POST' });
    setDetailsOpen(false);
    setReserveStatus('idle');
    setSeatsLeft(1);
    setWorkshopRequests(0);
    setReservationId(null);
    setRuntimeMode('Not run');
  }

  return (
    <div>
      <section className="paper-card" style={{ marginBottom: 'var(--space-16)' }}>
        <div className="pill-row">
          <span className="pill">Zero-to-Production Engineering Lab</span>
          <span className="pill pill-mono">Document + CSS + JS: loaded (0 workshop API calls)</span>
          <span className="pill pill-mono">
            {CURRICULUM_MANIFEST.totalModules} Modules · {CURRICULUM_MANIFEST.totalExercises} Exercises · {CURRICULUM_MANIFEST.capstones} Capstones
          </span>
        </div>

        <h1 className="editorial-h1">
          Learn how a single click travels from browser pixels to database commit—and back.
        </h1>
        <p className="subtitle-text" style={{ fontSize: 'var(--text-body)' }}>
          Never built a website before? Try two clicks right here on the <strong>Robotics Workshop</strong> card and see which one stays in your browser and which one needs a server.
        </p>

        {/* Operable Two-Click Browser Preview */}
        <div className="cards-grid" style={{ marginTop: 'var(--space-12)', marginBottom: 'var(--space-12)' }}>
          <div
            className="paper-card"
            style={{
              background: 'var(--color-background-secondary)',
              borderColor: 'var(--color-border-strong)',
            }}
          >
            <div className="pill-row" style={{ justifyContent: 'space-between' }}>
              <span className="pill pill-mono">Browser · https://workshop.local</span>
              <span className="pill pill-mono" data-testid="home-api-counter">
                Workshop API Requests: {workshopRequests}
              </span>
            </div>

            <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>
              Robotics workshop · {seatsLeft === 1 ? '1 seat left' : '0 seats left'}
            </h2>
            <p className="subtitle-text">
              {reserveStatus === 'reserved'
                ? `Seat reserved! Confirmation ID: ${reservationId} (${runtimeMode})`
                : reserveStatus === 'pending'
                  ? 'Reserving… (button disabled while request crosses the network)'
                  : 'Predict what happens before you click each button below.'}
            </p>

            {/* Step 1: Local Click Prediction */}
            <div className="callout-box callout-supporting" style={{ marginBottom: '10px' }}>
              <strong>Click 1: &ldquo;If you open Room details, does anyone else need to know?&rdquo;</strong>
              <div className="pill-row" style={{ marginTop: '6px' }}>
                <button
                  type="button"
                  className={`btn-paper ${localPrediction === 'local' ? 'btn-positive' : ''}`}
                  style={{ minHeight: '34px', padding: '4px 10px', fontSize: 'var(--text-caption)' }}
                  onClick={() => setLocalPrediction('local')}
                >
                  Predict: Stays in Browser (0 calls)
                </button>
                <button
                  type="button"
                  className={`btn-paper ${localPrediction === 'server' ? 'btn-danger' : ''}`}
                  style={{ minHeight: '34px', padding: '4px 10px', fontSize: 'var(--text-caption)' }}
                  onClick={() => setLocalPrediction('server')}
                >
                  Predict: Needs Server
                </button>
              </div>
              {localPrediction && (
                <div style={{ marginTop: '6px', fontSize: 'var(--text-caption)' }}>
                  {localPrediction === 'local'
                    ? '✓ Right—toggling already-loaded room details updates only your local DOM.'
                    : 'Try clicking Show details below and watch the Workshop API Requests counter!'}
                </div>
              )}
            </div>

            <div className="pill-row">
              <button
                type="button"
                className={`btn-paper ${detailsOpen ? 'btn-positive' : ''}`}
                aria-expanded={detailsOpen}
                onClick={handleShowDetails}
              >
                {detailsOpen ? 'Hide details' : 'Show details'}
              </button>
              <button
                type="button"
                className="btn-paper btn-positive"
                disabled={reserveStatus === 'pending' || seatsLeft === 0}
                onClick={handleReserveSeat}
              >
                {reserveStatus === 'pending'
                  ? 'Reserving…'
                  : reserveStatus === 'reserved'
                    ? 'Seat reserved ✓'
                    : 'Reserve seat'}
              </button>
              {reserveStatus !== 'idle' && (
                <button type="button" className="btn-paper" onClick={handleResetOrientation}>
                  Reset 1 seat
                </button>
              )}
            </div>

            {detailsOpen && (
              <div
                className="callout-box callout-positive"
                style={{ marginTop: '10px', marginBottom: 0 }}
                data-testid="home-room-details"
              >
                <strong>Room 204 · Tuesday 18:00 · Lab B</strong> — Local DOM updated (`aria-expanded=&quot;true&quot;`). Workshop API Requests remained <strong>{workshopRequests}</strong>.
              </div>
            )}
          </div>

          <div className="paper-card" style={{ background: 'var(--color-background-secondary)' }}>
            <span className="pill">Click 2 · Shared State</span>
            <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>
              &ldquo;If two students see one seat, who decides which student gets it?&rdquo;
            </h2>
            <p className="subtitle-text">
              Your browser can disable a button (`Reserving…`), but only the <strong>server + database</strong> can atomically claim the last seat (`1 → 0`) and reject a competing second student (`409 Conflict`).
            </p>
            <div className="pill-row" style={{ marginBottom: '10px' }}>
              <button
                type="button"
                className={`btn-paper ${reservePrediction === 'browser' ? 'btn-danger' : ''}`}
                style={{ minHeight: '34px', padding: '4px 10px', fontSize: 'var(--text-caption)' }}
                onClick={() => setReservePrediction('browser')}
              >
                Predict: Browser decides
              </button>
              <button
                type="button"
                className={`btn-paper ${reservePrediction === 'server' ? 'btn-positive' : ''}`}
                style={{ minHeight: '34px', padding: '4px 10px', fontSize: 'var(--text-caption)' }}
                onClick={() => setReservePrediction('server')}
              >
                Predict: Server + DB decides
              </button>
            </div>
            {reservePrediction && (
              <div className={`callout-box ${reservePrediction === 'server' ? 'callout-positive' : 'callout-warning'}`}>
                {reservePrediction === 'server'
                  ? '✓ Correct—only one central database transaction (`WHERE seats_left >= 1`) can arbitrate between two browsers.'
                  : 'Each browser only sees its own screen. Click Reserve seat on the left to watch the server commit and return 201 Created.'}
              </div>
            )}

            <div className="pill-row" style={{ marginTop: '10px' }}>
              {isReturning && resumeSync ? (
                <Link href={resumeHref} className="btn-paper btn-positive">
                  Resume · {resumeSync.title} (Step {resumeSync.stepIndex + 1})
                </Link>
              ) : null}
              <Link href="/fullstack" className="btn-paper btn-positive">
                Open 10-Step Full-Stack Trace →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="cards-grid" aria-label="Choose your learning path" style={{ marginBottom: 'var(--space-16)' }}>
        <Link href="/frontend" className="paper-card">
          <span className="pill">12 Tracks · {CURRICULUM_MANIFEST.frontendModules} Modules</span>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>Frontend Path</h2>
          <p className="subtitle-text">
            What happens in your browser: documents, styles, click handlers, state updates, accessibility &amp; UI tests.
          </p>
          <span className="btn-paper btn-positive">Open Frontend Path →</span>
        </Link>

        <Link href="/backend" className="paper-card">
          <span className="pill">12 Tracks · {CURRICULUM_MANIFEST.backendModules} Modules</span>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>Backend Path</h2>
          <p className="subtitle-text">
            What happens on the server: routes, identity checks, atomic database writes, protocols &amp; observability.
          </p>
          <span className="btn-paper btn-positive">Open Backend Path →</span>
        </Link>

        <Link href="/fullstack" className="paper-card">
          <span className="pill pill-progress">Interactive Flagship</span>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>Full-Stack Lab</h2>
          <p className="subtitle-text">
            Trace both sides of the Robotics Workshop reservation across 10 steps, 401/403/409 branches, and idempotent retries.
          </p>
          <span className="btn-paper btn-positive">Open Full-Stack Lab →</span>
        </Link>
      </section>

      <section className="cards-grid" aria-label="Practice and verification">
        <Link href="/labs/testing" className="paper-card">
          <span className="pill">Arrange · Act · Assert</span>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>Testing Universe</h2>
          <p className="subtitle-text">Run real assertions, trigger a deliberate failure, fix it, and verify the rerun.</p>
        </Link>
        <Link href="/labs/security" className="paper-card">
          <span className="pill">OWASP Trust Boundaries</span>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>Security Universe</h2>
          <p className="subtitle-text">Inspect signed-out, unauthorized, SSRF, and validation blocks with synthetic fixtures.</p>
        </Link>
        <Link href="/modules" className="paper-card">
          <span className="pill">Searchable Catalog</span>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>All {CURRICULUM_MANIFEST.totalModules} Modules</h2>
          <p className="subtitle-text">Filter every frontend and backend lesson by question, topic, or track after orientation.</p>
        </Link>
      </section>
    </div>
  );
}
