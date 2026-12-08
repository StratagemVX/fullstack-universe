'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import type { CurriculumModule, Difficulty, HttpMethod } from '@api-universe/curriculum';
import { VisualizationEngine } from './isometric/VisualizationEngine';
import { useLearner } from './LearnerProvider';
import { apiFetch } from '@/lib/apiClient';

export function ModuleDetailView({ module }: { module: CurriculumModule }) {
  const {
    state,
    markModuleVisited,
    markExercisePracticed,
    markExerciseVerified,
    toggleBookmark,
    setNote,
    setQuizScore,
  } = useLearner();

  const [depth, setDepth] = useState<Difficulty>(state.learningMode);
  const [selectedMethod, setSelectedMethod] = useState<HttpMethod>(module.liveRequest.method);
  const [liveStatus, setLiveStatus] = useState<string | null>(null);
  const [liveMode, setLiveMode] = useState<string | null>(null);
  const [liveBody, setLiveBody] = useState<string | null>(null);
  const [predictionChoices, setPredictionChoices] = useState<Record<string, number>>({});
  const [exerciseFeedback, setExerciseFeedback] = useState<Record<string, { ok: boolean; text: string }>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [failureOut, setFailureOut] = useState<string | null>(null);

  useEffect(() => {
    markModuleVisited(module.slug);
  }, [module.slug, markModuleVisited]);

  const isMastered = state.completedModules.includes(module.slug);
  const isBookmarked = state.bookmarks.some((b) => b.slug === module.slug);

  async function runLiveRequest() {
    setLiveStatus('Sending...');
    try {
      const res = await apiFetch(module.liveRequest.path, {
        method: selectedMethod,
        headers: module.liveRequest.headers,
      });
      const text = await res.text();
      setLiveStatus(`${res.status} ${res.statusText}`);
      setLiveMode(text.includes('serverless-fallback') ? 'Serverless Fallback' : 'Verified Live API');
      setLiveBody(text);
    } catch (err) {
      setLiveStatus('Request failed');
      setLiveBody(err instanceof Error ? err.message : 'Unknown error');
    }
  }

  async function checkExercise(exId: string) {
    const ex = module.exercises.find((e) => e.id === exId);
    if (!ex) return;
    markExercisePracticed(ex.id);

    if (ex.mode === 'prediction') {
      const picked = predictionChoices[ex.id];
      if (typeof picked !== 'number') {
        setExerciseFeedback((f) => ({
          ...f,
          [ex.id]: { ok: false, text: 'Select one of the choices above before checking.' },
        }));
        return;
      }
      if (picked === ex.validation.expectedChoiceIndex) {
        markExerciseVerified(ex.id, module.slug);
        setExerciseFeedback((f) => ({
          ...f,
          [ex.id]: { ok: true, text: `Verified! "${ex.expectedOutcome}" matches the module acceptance check.` },
        }));
      } else {
        setExerciseFeedback((f) => ({
          ...f,
          [ex.id]: { ok: false, text: `Incorrect prediction. Hint: ${ex.hint}` },
        }));
      }
      return;
    }

    // Execution exercise: actually run the request and assert status
    try {
      const targetPath = ex.endpoint ?? module.liveRequest.path;
      const targetMethod = ex.method ?? selectedMethod;
      const res = await apiFetch(targetPath, {
        method: targetMethod,
        headers: { 'Content-Type': 'application/json' },
        body: targetMethod === 'POST' ? JSON.stringify({ demoRole: 'student', sku: `EX-${Date.now()}`, name: 'Test', price_cents: 100 }) : undefined,
      });
      const expectedStatus = ex.validation.expectedStatus ?? 200;
      const passed = res.status === expectedStatus || (expectedStatus === 201 && (res.status === 200 || res.status === 201));
      if (passed) {
        markExerciseVerified(ex.id, module.slug);
        setExerciseFeedback((f) => ({
          ...f,
          [ex.id]: { ok: true, text: `Verified! Observed HTTP ${res.status} from ${targetMethod} ${targetPath}.` },
        }));
      } else {
        setExerciseFeedback((f) => ({
          ...f,
          [ex.id]: { ok: false, text: `Expected HTTP ${expectedStatus}, but observed HTTP ${res.status}. Hint: ${ex.hint}` },
        }));
      }
    } catch (err) {
      setExerciseFeedback((f) => ({
        ...f,
        [ex.id]: { ok: false, text: `Execution failed: ${err instanceof Error ? err.message : 'Network error'}` },
      }));
    }
  }

  return (
    <div>
      <nav aria-label="Breadcrumb" className="subtitle-text" style={{ marginBottom: '8px' }}>
        <Link href="/">Home</Link> &gt;{' '}
        <Link href={`/${module.path}`}>{module.path === 'frontend' ? 'Frontend' : 'Backend'}</Link> &gt;{' '}
        <span>{module.levelTitle}</span> &gt; <strong>{module.id}</strong>
      </nav>

      <div className="pill-row">
        <span className="pill">{module.levelTitle}</span>
        <span className="pill pill-mono">{module.id}</span>
        <span className="pill">{module.difficulty}</span>
        <button type="button" className="btn-paper" onClick={() => toggleBookmark(module.slug, 0)}>
          {isBookmarked ? '★ Bookmarked' : '☆ Bookmark'}
        </button>
        <span className={`pill ${isMastered ? 'pill-progress' : ''}`}>
          {isMastered ? '✓ Verified Mastery' : 'In Progress (pass exercises to master)'}
        </span>
      </div>

      <h1 className="editorial-h1">{module.title}</h1>
      <p className="subtitle-text">{module.subtitle}</p>

      <div className="viz-toolbar">
        <div className="viz-badges">
          <span>Depth Mode:</span>
          {(['beginner', 'developer', 'architect'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              className={`btn-paper ${depth === mode ? 'btn-positive' : ''}`}
              onClick={() => setDepth(mode)}
            >
              {mode.charAt(0).toUpperCase() + mode.slice(1)}
            </button>
          ))}
        </div>
        <div className="viz-controls">
          <a href="#diagram" className="pill">Scene</a>
          <a href="#live-request" className="pill">Run</a>
          <a href="#exercises" className="pill">Graded Exercises</a>
          <a href="#quiz" className="pill">Quiz</a>
        </div>
      </div>

      <div className="callout-box callout-positive">
        <strong>{depth.toUpperCase()} PERSPECTIVE:</strong> {module.perspectives[depth]}
      </div>

      <section id="diagram" style={{ marginBottom: 'var(--space-18)' }}>
        <VisualizationEngine
          module={module}
          selectedMethod={selectedMethod}
          onMethodChange={setSelectedMethod}
        />
      </section>

      <section id="live-request" className="paper-card" style={{ marginBottom: 'var(--space-16)' }}>
        <h2 style={{ fontSize: 'var(--text-heading-md)' }}>Live Request &amp; Failure Fixture</h2>
        <p className="subtitle-text">
          Active Target (synced with diagram): <code>{selectedMethod} {module.liveRequest.path}</code>
        </p>
        <div className="pill-row">
          <button type="button" className="btn-paper btn-positive" onClick={runLiveRequest}>
            ▶ Run {selectedMethod} {module.liveRequest.path}
          </button>
          <button
            type="button"
            className="btn-paper btn-danger"
            onClick={() =>
              setFailureOut(
                JSON.stringify(
                  {
                    fixture: module.failureFixture.label,
                    trigger: module.failureFixture.trigger,
                    expectedStatus: module.failureFixture.expectedStatus,
                    recovery: module.failureFixture.recovery,
                  },
                  null,
                  2,
                ),
              )
            }
          >
            Inspect Boundary / Failure Fixture
          </button>
        </div>
        {liveStatus && (
          <div style={{ marginTop: 'var(--space-10)' }}>
            <span className="pill pill-mono">{liveStatus}</span>{' '}
            {liveMode && <span className="pill pill-mono">{liveMode}</span>}
            <pre className="code-block" style={{ marginTop: 'var(--space-8)' }}>{liveBody}</pre>
          </div>
        )}
        {failureOut && (
          <pre className="code-block" style={{ marginTop: 'var(--space-8)' }}>{failureOut}</pre>
        )}
      </section>

      <section id="exercises" className="paper-card" style={{ marginBottom: 'var(--space-16)' }}>
        <h2 style={{ fontSize: 'var(--text-heading-md)' }}>Graded Exercises ({module.exercises.length})</h2>
        <p className="subtitle-text">
          Only a passing check of your actual prediction or executed response earns verified mastery.
        </p>
        <div className="cards-grid">
          {module.exercises.map((ex) => {
            const verified = state.verifiedExercises.includes(ex.id);
            const fb = exerciseFeedback[ex.id];
            return (
              <div key={ex.id} className="callout-box callout-neutral">
                <div className="pill-row">
                  <span className="pill pill-mono">{ex.mode.toUpperCase()}</span>
                  {verified && <span className="pill pill-progress">✓ Verified</span>}
                </div>
                <h3>{ex.title}</h3>
                <p>{ex.prompt}</p>

                {ex.mode === 'prediction' && ex.choices && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '10px' }}>
                    {ex.choices.map((c, idx) => (
                      <label key={c} style={{ display: 'flex', gap: '8px', alignItems: 'center', cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name={`pred-${ex.id}`}
                          checked={predictionChoices[ex.id] === idx}
                          onChange={() => setPredictionChoices((prev) => ({ ...prev, [ex.id]: idx }))}
                        />
                        <span>{c}</span>
                      </label>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  className="btn-paper btn-positive"
                  onClick={() => checkExercise(ex.id)}
                >
                  {ex.mode === 'prediction' ? 'Check Prediction' : 'Run & Verify Result'}
                </button>

                {fb && (
                  <div className={`callout-box ${fb.ok ? 'callout-positive' : 'callout-warning'}`} style={{ marginTop: '8px', marginBottom: 0 }}>
                    {fb.text}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section id="quiz" className="paper-card" style={{ marginBottom: 'var(--space-16)' }}>
        <h2 style={{ fontSize: 'var(--text-heading-md)' }}>Knowledge Check</h2>
        {module.quiz.map((q) => {
          const picked = quizAnswers[q.id];
          return (
            <div key={q.id} className="callout-box callout-neutral">
              <p><strong>{q.question}</strong></p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {q.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    className={`btn-paper ${picked === idx ? (idx === q.correctIndex ? 'btn-positive' : 'btn-danger') : ''}`}
                    style={{ justifyContent: 'flex-start', textAlign: 'left' }}
                    onClick={() => {
                      setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }));
                      if (idx === q.correctIndex) setQuizScore(module.slug, 100);
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {typeof picked === 'number' && (
                <p style={{ marginTop: '8px' }}>
                  {picked === q.correctIndex ? '✓ Correct: ' : '✗ Explanation: '}
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </section>

      <section className="paper-card">
        <h2 style={{ fontSize: 'var(--text-heading-md)' }}>Study Notes (Local Persistence)</h2>
        <textarea
          className="textarea-paper"
          placeholder="Write your takeaways for this module..."
          value={state.notes[module.slug] ?? ''}
          onChange={(e) => setNote(module.slug, e.target.value)}
        />
      </section>
    </div>
  );
}
