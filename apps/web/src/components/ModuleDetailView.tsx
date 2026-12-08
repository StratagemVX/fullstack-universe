'use client';

import React, { useState } from 'react';
import type { CurriculumModule, Difficulty } from '@api-universe/curriculum';
import { VisualizationEngine } from './isometric/VisualizationEngine';
import { useLearner } from './LearnerProvider';
import { apiFetch } from '@/lib/apiClient';

export function ModuleDetailView({ module }: { module: CurriculumModule }) {
  const { state, toggleModuleComplete, toggleBookmark, markExerciseComplete, setNote, setQuizScore } = useLearner();
  const [depth, setDepth] = useState<Difficulty>(state.learningMode);
  const [liveStatus, setLiveStatus] = useState<string | null>(null);
  const [liveBody, setLiveBody] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const isCompleted = state.completedModules.includes(module.slug);
  const isBookmarked = state.bookmarks.includes(module.slug);

  async function runLiveRequest() {
    setLiveStatus('Sending...');
    try {
      const res = await apiFetch(module.liveRequest.path, {
        method: module.liveRequest.method,
        headers: module.liveRequest.headers,
      });
      const text = await res.text();
      setLiveStatus(`${res.status} ${res.statusText}`);
      setLiveBody(text);
    } catch (err) {
      setLiveStatus('Request failed');
      setLiveBody(err instanceof Error ? err.message : 'Unknown error');
    }
  }

  return (
    <div>
      <div className="pill-row">
        <span className="pill">{module.levelTitle}</span>
        <span className="pill pill-mono">Module {module.id}/120</span>
        <span className="pill">{module.difficulty}</span>
        <button type="button" className="btn-paper" onClick={() => toggleBookmark(module.slug)}>
          {isBookmarked ? '★ Bookmarked' : '☆ Bookmark'}
        </button>
        <button
          type="button"
          className={`btn-paper ${isCompleted ? 'btn-positive' : ''}`}
          onClick={() => toggleModuleComplete(module.slug)}
        >
          {isCompleted ? '✓ Completed' : 'Mark Complete'}
        </button>
      </div>

      <h1 className="editorial-h1">{module.title}</h1>
      <p className="subtitle-text">{module.subtitle}</p>

      {/* Depth Mode Switcher */}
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
          <a href="#diagram" className="pill">Diagram</a>
          <a href="#live-request" className="pill">Run request</a>
          <a href="#exercises" className="pill">Exercises</a>
          <a href="#quiz" className="pill">Knowledge check</a>
        </div>
      </div>

      <div className="callout-box callout-positive">
        <strong>{depth.toUpperCase()} PERSPECTIVE:</strong> {module.perspectives[depth]}
      </div>

      <section id="diagram" style={{ marginBottom: 'var(--space-18)' }}>
        <VisualizationEngine module={module} />
      </section>

      <section id="live-request" className="paper-card" style={{ marginBottom: 'var(--space-16)' }}>
        <h2 style={{ fontSize: 'var(--text-heading-md)' }}>Live Sandbox Request</h2>
        <p className="subtitle-text">
          Target: <code>{module.liveRequest.method} {module.liveRequest.path}</code>
        </p>
        <button type="button" className="btn-paper btn-positive" onClick={runLiveRequest}>
          ▶ Run live request
        </button>
        {liveStatus && (
          <div style={{ marginTop: 'var(--space-10)' }}>
            <span className="pill pill-mono">{liveStatus}</span>
            <pre className="code-block" style={{ marginTop: 'var(--space-8)' }}>
              {liveBody}
            </pre>
          </div>
        )}
      </section>

      <section id="exercises" className="paper-card" style={{ marginBottom: 'var(--space-16)' }}>
        <h2 style={{ fontSize: 'var(--text-heading-md)' }}>Validated Exercises ({module.exercises.length})</h2>
        <div className="cards-grid">
          {module.exercises.map((ex) => {
            const done = state.completedExercises.includes(ex.id);
            return (
              <div key={ex.id} className="callout-box callout-neutral">
                <div className="pill-row">
                  <span className="pill pill-mono">{ex.validation.type}</span>
                  {done && <span className="pill pill-progress">Passed</span>}
                </div>
                <h3>{ex.title}</h3>
                <p>{ex.prompt}</p>
                {ex.starterCode && <pre className="code-block">{ex.starterCode}</pre>}
                <button
                  type="button"
                  className="btn-paper btn-positive"
                  onClick={() => markExerciseComplete(ex.id)}
                >
                  {done ? '✓ Verified' : 'Verify Exercise'}
                </button>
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
                    style={{ justifyContent: 'flex-start' }}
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
        <h2 style={{ fontSize: 'var(--text-heading-md)' }}>Personal Study Notes</h2>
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
