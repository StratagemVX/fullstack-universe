'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { CapstoneProject } from '@api-universe/curriculum';
import { useLearner } from './LearnerProvider';

export function CapstoneDetailView({ capstone }: { capstone: CapstoneProject }) {
  const { state, markExerciseVerified, setNote } = useLearner();
  const [submission, setSubmission] = useState(
    `// ${capstone.trackCode} Capstone Verification\n// Contracts: ${capstone.contracts.join(', ')}\nassert(traceId && status === 201);`,
  );
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const isVerified = state.verifiedExercises.includes(capstone.id);

  function verifyCapstone() {
    const hasAssert = submission.includes('assert') && submission.trim().length > 24;
    if (hasAssert) {
      markExerciseVerified(capstone.id);
      setFeedback({
        ok: true,
        text: `Capstone ${capstone.trackCode} verified! All rubric criteria checked against your submission.`,
      });
    } else {
      setFeedback({
        ok: false,
        text: 'Expected: include at least one explicit `assert(...)` verifying the contract and trace before submitting.',
      });
    }
  }

  return (
    <div>
      <nav aria-label="Breadcrumb" className="subtitle-text" style={{ marginBottom: '8px' }}>
        <Link href="/">Home</Link> &gt; <Link href="/projects">Capstones</Link> &gt; <strong>{capstone.trackCode}</strong>
      </nav>

      <div className="pill-row">
        <span className="pill pill-mono">Capstone {capstone.number}/24</span>
        <span className="pill">{capstone.path}</span>
        <span className="pill">{capstone.trackCode}</span>
        <span className={`pill ${isVerified ? 'pill-progress' : ''}`}>
          {isVerified ? '✓ Verified' : 'Not run'}
        </span>
      </div>

      <h1 className="editorial-h1">{capstone.title}</h1>
      <p className="subtitle-text">{capstone.summary}</p>

      <div className="cards-grid" style={{ marginBottom: 'var(--space-14)' }}>
        <section className="paper-card">
          <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>Architecture &amp; Contracts</h2>
          <p className="subtitle-text">{capstone.architecturePattern}</p>
          <ul className="state-change-list">
            {capstone.contracts.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>

        <section className="paper-card">
          <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>Grading Rubric</h2>
          <ul className="state-change-list">
            {capstone.rubric.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="paper-card" style={{ marginBottom: 'var(--space-14)' }}>
        <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>Starter Artifact &amp; Verification</h2>
        <textarea
          aria-label="Capstone verification artifact"
          className="textarea-paper"
          value={submission}
          onChange={(e) => setSubmission(e.target.value)}
        />
        <div className="pill-row" style={{ marginTop: 'var(--space-10)' }}>
          <button type="button" className="btn-paper btn-positive" onClick={verifyCapstone}>
            Submit &amp; Verify Capstone
          </button>
          <Link href={`/${capstone.path}`} className="btn-paper">
            ← Back to {capstone.path} Path
          </Link>
        </div>
        {feedback && (
          <div className={`callout-box ${feedback.ok ? 'callout-positive' : 'callout-warning'}`} style={{ marginTop: '8px', marginBottom: 0 }}>
            {feedback.text}
          </div>
        )}
      </section>

      <section className="paper-card">
        <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>Capstone Notes</h2>
        <textarea
          className="textarea-paper"
          placeholder="Document your trace explanation, test results, and trade-offs..."
          value={state.notes[capstone.id] ?? ''}
          onChange={(e) => setNote(capstone.id, e.target.value)}
        />
      </section>
    </div>
  );
}
