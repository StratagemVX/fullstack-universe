'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { CapstoneProject } from '@api-universe/curriculum';
import { useLearner } from './LearnerProvider';

export function CapstoneDetailView({ capstone }: { capstone: CapstoneProject }) {
  const { state, markExerciseVerified, setNote } = useLearner();
  const starterTemplate = `// ${capstone.trackCode} Capstone Starter (replace with your contract assertions)\n// Contracts: ${capstone.contracts.join(', ')}\n`;
  const [submission, setSubmission] = useState(starterTemplate);
  const [selfReviewChecked, setSelfReviewChecked] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const isVerified = state.verifiedExercises.includes(capstone.id);

  function verifyCapstone() {
    const trimmed = submission.trim();
    if (trimmed === starterTemplate.trim()) {
      setFeedback({
        ok: false,
        text: 'Expected: edit the starter template and write original contract assertions before submitting.',
      });
      return;
    }
    const hasAssertCall = /assert\s*\(/.test(trimmed) || /expect\s*\(/.test(trimmed);
    const mentionsContract = capstone.contracts.some((c) => trimmed.toLowerCase().includes(c.split(' ')[0].toLowerCase())) || /\b(200|201|401|403|409|422)\b/.test(trimmed);

    if (!hasAssertCall || !mentionsContract) {
      setFeedback({
        ok: false,
        text: `Expected: include an explicit assert(...) or expect(...) checking at least one contract (${capstone.contracts[0]}) or HTTP status code.`,
      });
      return;
    }

    if (!selfReviewChecked) {
      setFeedback({
        ok: false,
        text: 'Auto-checks passed, but human-reviewed rubric items are still Review-Pending. Confirm the self-review checklist below to record capstone completion.',
      });
      return;
    }

    markExerciseVerified(capstone.id);
    setFeedback({
      ok: true,
      text: `Capstone ${capstone.trackCode} verified! Automated contract assertions passed and self-review checklist confirmed.`,
    });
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
          {isVerified ? '✓ Verified' : selfReviewChecked ? 'Auto-Check Ready' : 'Review-Pending'}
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
          <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>Grading Rubric (Auto + Human Review)</h2>
          <ul className="state-change-list">
            {capstone.rubric.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="paper-card" style={{ marginBottom: 'var(--space-14)' }}>
        <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>Deliverable &amp; Contract Assertions</h2>
        <textarea
          aria-label="Capstone verification artifact"
          className="textarea-paper"
          value={submission}
          onChange={(e) => setSubmission(e.target.value)}
        />
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '10px', fontSize: 'var(--text-caption)' }}>
          <input
            type="checkbox"
            checked={selfReviewChecked}
            onChange={(e) => setSelfReviewChecked(e.target.checked)}
          />
          <span>Self-Review Confirmation: I verified edge cases, accessibility, and failure recovery for {capstone.trackCode}.</span>
        </label>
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
          aria-label="Capstone notes"
          className="textarea-paper"
          placeholder="Document architecture trade-offs or design decisions..."
          value={state.notes[capstone.id] ?? ''}
          onChange={(e) => setNote(capstone.id, e.target.value)}
        />
      </section>
    </div>
  );
}
