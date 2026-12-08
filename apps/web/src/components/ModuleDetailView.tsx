'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CURRICULUM_MODULES,
  type CurriculumModule,
  type Difficulty,
  type HttpMethod,
} from '@api-universe/curriculum';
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
  const [codeDrafts, setCodeDrafts] = useState<Record<string, string>>({});
  const [exerciseFeedback, setExerciseFeedback] = useState<Record<string, { ok: boolean; text: string }>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [failureOut, setFailureOut] = useState<string | null>(null);

  useEffect(() => {
    markModuleVisited(module.slug);
  }, [module.slug, markModuleVisited]);

  const requiredIds = module.exercises.map((e) => e.id);
  const verifiedCount = requiredIds.filter((id) => state.verifiedExercises.includes(id)).length;
  const remainingCount = requiredIds.length - verifiedCount;
  const isMastered = state.completedModules.includes(module.slug);
  const isBookmarked = state.bookmarks.some((b) => b.slug === module.slug);

  // Next lesson / Prerequisite / Track capstone / Course completion
  const pathModules = CURRICULUM_MODULES.filter((m) => m.path === module.path);
  const idxInPath = pathModules.findIndex((m) => m.id === module.id);
  const prevModule = idxInPath > 0 ? pathModules[idxInPath - 1] : null;
  const nextModule = idxInPath >= 0 && idxInPath + 1 < pathModules.length ? pathModules[idxInPath + 1] : null;
  const isTrackBoundary = module.id.endsWith('.10');
  const capstoneId = `${module.trackCode.toLowerCase()}-capstone`;

  const [workshopReturnStep, setWorkshopReturnStep] = useState<number | null>(null);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('from') === 'workshop') {
      const s = Number(params.get('step'));
      setWorkshopReturnStep(Number.isInteger(s) && s >= 1 ? s : 1);
    }
  }, []);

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
          [ex.id]: { ok: false, text: 'Expected: select an option first. Actual: none selected.' },
        }));
        return;
      }
      if (picked === ex.validation.expectedChoiceIndex) {
        markExerciseVerified(ex.id, module.slug, requiredIds);
        setExerciseFeedback((f) => ({
          ...f,
          [ex.id]: { ok: true, text: `Verified! "${ex.expectedOutcome}" matches the module acceptance check.` },
        }));
      } else {
        setExerciseFeedback((f) => ({
          ...f,
          [ex.id]: {
            ok: false,
            text: `Expected: "${ex.expectedOutcome}". Actual: "${ex.choices?.[picked] ?? 'Unknown'}". Hint: ${ex.hint}`,
          },
        }));
      }
      return;
    }

    if (ex.validation.type === 'fixture-check') {
      const draft = codeDrafts[ex.id] ?? ex.starterCode ?? '';
      const requiredTokens = ex.validation.requiredTokens ?? [];
      const missing = requiredTokens.filter((tok) => !draft.includes(tok));
      const hasUnsafe = draft.includes('innerHTML') || draft.includes('SECRET_KEY');
      if (missing.length === 0 && !hasUnsafe && draft.trim().length > 8) {
        markExerciseVerified(ex.id, module.slug, requiredIds);
        setExerciseFeedback((f) => ({
          ...f,
          [ex.id]: { ok: true, text: `Verified! Your edited snippet includes ${requiredTokens.join(', ')} with safe patterns.` },
        }));
      } else {
        setExerciseFeedback((f) => ({
          ...f,
          [ex.id]: {
            ok: false,
            text: `Expected: snippet containing ${requiredTokens.join(', ')} without unsafe sinks. Actual: ${hasUnsafe ? 'unsafe sink detected' : `missing ${missing.join(', ')}`}. Hint: ${ex.hint}`,
          },
        }));
      }
      return;
    }

    // Execution HTTP check
    try {
      const targetPath = ex.endpoint ?? module.liveRequest.path;
      const targetMethod = ex.method ?? selectedMethod;
      const res = await apiFetch(targetPath, {
        method: targetMethod,
        headers: { 'Content-Type': 'application/json' },
        body:
          targetMethod === 'POST'
            ? JSON.stringify({ demoRole: 'student', sku: `EX-${Date.now()}`, name: 'Test', price_cents: 100 })
            : undefined,
      });
      const expectedStatus = ex.validation.expectedStatus ?? 200;
      const passed = res.status === expectedStatus;
      if (passed) {
        markExerciseVerified(ex.id, module.slug, requiredIds);
        setExerciseFeedback((f) => ({
          ...f,
          [ex.id]: { ok: true, text: `Verified! Observed exact HTTP ${res.status} from ${targetMethod} ${targetPath}.` },
        }));
      } else {
        setExerciseFeedback((f) => ({
          ...f,
          [ex.id]: {
            ok: false,
            text: `Expected: exact HTTP ${expectedStatus}. Actual: HTTP ${res.status}. Hint: ${ex.hint}`,
          },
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
        {prevModule && (
          <span style={{ marginLeft: '12px' }}>
            · Prerequisite:{' '}
            <Link href={`/${prevModule.path}/${prevModule.slug}`} style={{ textDecoration: 'underline' }}>
              {prevModule.id}
            </Link>
          </span>
        )}
      </nav>

      {workshopReturnStep !== null && (
        <div className="callout-box callout-positive" style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <span>Came from <strong>Robotics Workshop Trace (Step {workshopReturnStep})</strong></span>
          <Link href={`/fullstack?step=${workshopReturnStep}`} className="btn-paper btn-positive">
            ← Return to Workshop Step {workshopReturnStep}
          </Link>
        </div>
      )}

      <div className="pill-row">
        <span className="pill">{module.levelTitle}</span>
        <span className="pill pill-mono">{module.id}</span>
        <span className="pill">{module.difficulty}</span>
        <button type="button" className="btn-paper" onClick={() => toggleBookmark(module.slug, 0)}>
          {isBookmarked ? '★ Bookmarked' : '☆ Bookmark'}
        </button>
        <span className={`pill ${isMastered ? 'pill-progress' : ''}`} data-testid="module-mastery-badge">
          {isMastered
            ? '✓ Mastered (All checks passed)'
            : `${verifiedCount}/${requiredIds.length} verified (${remainingCount} remaining)`}
        </span>
      </div>

      <h1 className="editorial-h1">{module.title}</h1>

      {/* Everyday-language Lesson Orientation (3 questions) */}
      <section className="cards-grid" style={{ marginBottom: 'var(--space-14)' }} aria-label="Lesson Orientation">
        <div className="callout-box callout-positive" style={{ marginBottom: 0 }}>
          <strong>What will I do?</strong>
          <div>Run the experiment &ldquo;{module.visualExperiment}&rdquo; and pass {requiredIds.length} checks.</div>
        </div>
        <div className="callout-box callout-supporting" style={{ marginBottom: 0 }}>
          <strong>What should I watch?</strong>
          <div>Watch which actor owns the change, the direction of arrows, and the boundary decision.</div>
        </div>
        <div className="callout-box callout-neutral" style={{ marginBottom: 0 }}>
          <strong>What will I explain afterward?</strong>
          <div>How to verify &ldquo;{module.acceptanceCheck}&rdquo; and recover from a boundary failure.</div>
        </div>
      </section>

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
        <strong>{depth.toUpperCase()} VIEW:</strong> {module.perspectives[depth]}
      </div>

      <section id="diagram" style={{ marginBottom: 'var(--space-18)' }}>
        <VisualizationEngine
          module={module}
          depth={depth}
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
        {failureOut && <pre className="code-block" style={{ marginTop: 'var(--space-8)' }}>{failureOut}</pre>}
      </section>

      <section id="exercises" className="paper-card" style={{ marginBottom: 'var(--space-16)' }}>
        <h2 style={{ fontSize: 'var(--text-heading-md)' }}>Graded Exercises ({module.exercises.length})</h2>
        <p className="subtitle-text">
          Both checks must pass to earn module mastery ({remainingCount} remaining).
        </p>
        <div className="cards-grid">
          {module.exercises.map((ex) => {
            const verified = state.verifiedExercises.includes(ex.id);
            const fb = exerciseFeedback[ex.id];
            return (
              <div key={ex.id} className="callout-box callout-neutral">
                <div className="pill-row">
                  <span className="pill pill-mono">{ex.mode.toUpperCase()}</span>
                  <span className="pill pill-mono">{verified ? '✓ Verified' : 'Not run'}</span>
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

                {ex.validation.type === 'fixture-check' && (
                  <textarea
                    aria-label={`Edit solution for ${ex.title}`}
                    className="textarea-paper"
                    style={{ marginBottom: '10px', minHeight: '90px' }}
                    value={codeDrafts[ex.id] ?? ex.starterCode ?? ''}
                    onChange={(e) => setCodeDrafts((prev) => ({ ...prev, [ex.id]: e.target.value }))}
                  />
                )}

                <button type="button" className="btn-paper btn-positive" onClick={() => checkExercise(ex.id)}>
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

      <section className="paper-card" style={{ marginBottom: 'var(--space-16)' }}>
        <h2 style={{ fontSize: 'var(--text-heading-md)' }}>Study Notes (Local Persistence)</h2>
        <textarea
          className="textarea-paper"
          placeholder="Write your takeaways for this module..."
          value={state.notes[module.slug] ?? ''}
          onChange={(e) => setNote(module.slug, e.target.value)}
        />
      </section>

      {/* Recap & Named Next Lesson / Track Capstone / Course Completion */}
      <section className="paper-card" aria-label="Lesson Recap and Next Step">
        <h2 style={{ fontSize: 'var(--text-heading-md)' }}>Recap &amp; What Follows</h2>
        <p className="subtitle-text">
          You explored <strong>{module.title}</strong> ({module.visualExperiment}) and how to verify &ldquo;{module.acceptanceCheck}&rdquo;.
        </p>

        {isTrackBoundary ? (
          <div>
            <p className="subtitle-text">
              You reached the end of <strong>{module.levelTitle}</strong>. Complete the track capstone to prove your work before advancing.
            </p>
            <div className="pill-row">
              <Link href={`/projects/${capstoneId}`} className="btn-paper btn-positive">
                Open {module.trackCode} Capstone →
              </Link>
              {nextModule && (
                <Link href={`/${nextModule.path}/${nextModule.slug}`} className="btn-paper">
                  Next lesson · {nextModule.title} →
                </Link>
              )}
            </div>
          </div>
        ) : nextModule ? (
          <div>
            <p className="subtitle-text">
              Next, <strong>{nextModule.title}</strong> builds directly on this step by exploring {nextModule.visualExperiment}.
            </p>
            <Link href={`/${nextModule.path}/${nextModule.slug}`} className="btn-paper btn-positive">
              Next lesson · {nextModule.title} →
            </Link>
          </div>
        ) : (
          <div>
            <p className="subtitle-text">
              Course boundary reached! You have reached the final module of the {module.path} path. Review your verified progress and capstones.
            </p>
            <Link href="/progress" className="btn-paper btn-positive">
              View Verified Completion Summary →
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
