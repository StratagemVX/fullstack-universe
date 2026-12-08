'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CURRICULUM_MANIFEST, getModuleBySlug } from '@api-universe/curriculum';
import { loadSessionSync, type SessionSyncState } from '@/lib/storage';
import { useLearner } from './LearnerProvider';

export function HomeOrientation() {
  const { state } = useLearner();
  const [resumeSync, setResumeSync] = useState<SessionSyncState | null>(null);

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

  return (
    <div>
      <section className="paper-card" style={{ marginBottom: 'var(--space-16)' }}>
        <div className="pill-row">
          <span className="pill">Zero-to-Production Engineering Lab</span>
          <span className="pill pill-mono">
            {CURRICULUM_MANIFEST.totalModules} Modules · {CURRICULUM_MANIFEST.totalExercises} Graded Exercises · {CURRICULUM_MANIFEST.capstones} Capstones
          </span>
        </div>

        <h1 className="editorial-h1">
          Learn how a single click travels from browser pixels to database commit—and back.
        </h1>
        <p className="subtitle-text" style={{ fontSize: 'var(--text-body)' }}>
          Start with one real interaction: reserving the last seat in a synthetic robotics workshop. Predict what happens, inspect every boundary, test failures, and verify assertions.
        </p>

        <div className="pill-row" style={{ marginTop: 'var(--space-12)' }}>
          {isReturning && resumeSync ? (
            <>
              <Link href={resumeHref} className="btn-paper btn-positive">
                Continue · {resumeSync.title} (Step {resumeSync.stepIndex + 1})
              </Link>
              <Link href="/fullstack" className="btn-paper">
                Start here · Which clicks need a server?
              </Link>
            </>
          ) : (
            <Link href="/fullstack" className="btn-paper btn-positive">
              Start here · Which clicks need a server?
            </Link>
          )}
        </div>
      </section>

      <section className="cards-grid" aria-label="Choose your learning path" style={{ marginBottom: 'var(--space-16)' }}>
        <Link href="/frontend" className="paper-card">
          <span className="pill">12 Tracks · {CURRICULUM_MANIFEST.frontendModules} Modules</span>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>Frontend Path</h2>
          <p className="subtitle-text">
            What happens in my browser: HTML semantics, CSS cascade, JavaScript event loop, React render/commit, accessibility &amp; testing.
          </p>
          <span className="btn-paper btn-positive">Open Frontend Path →</span>
        </Link>

        <Link href="/backend" className="paper-card">
          <span className="pill">12 Tracks · {CURRICULUM_MANIFEST.backendModules} Modules</span>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>Backend Path</h2>
          <p className="subtitle-text">
            What happens after the server receives it: HTTP contracts, SQLite ACID transactions, AuthN/AuthZ, queues, protocols &amp; observability.
          </p>
          <span className="btn-paper btn-positive">Open Backend Path →</span>
        </Link>

        <Link href="/fullstack" className="paper-card">
          <span className="pill pill-progress">Interactive Flagship</span>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>Full-Stack Lab</h2>
          <p className="subtitle-text">
            Follow both sides of the Robotics Workshop reservation from local DOM toggle to POST, AuthZ gate, DB commit, and assertion.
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
        <Link href="/projects" className="paper-card">
          <span className="pill">{CURRICULUM_MANIFEST.capstones} Capstones</span>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>Track Capstones</h2>
          <p className="subtitle-text">Complete one rubric-backed project per track with starter briefs and verification.</p>
        </Link>
      </section>
    </div>
  );
}
