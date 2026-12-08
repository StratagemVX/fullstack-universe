'use client';

import React from 'react';
import Link from 'next/link';
import { CURRICULUM_MANIFEST, getModulesByPath } from '@api-universe/curriculum';
import { useLearner } from '@/components/LearnerProvider';

export default function ProgressPage() {
  const { state, resetProgress } = useLearner();
  const feModules = getModulesByPath('frontend');
  const beModules = getModulesByPath('backend');
  const feMastered = feModules.filter((m) => state.completedModules.includes(m.slug)).length;
  const beMastered = beModules.filter((m) => state.completedModules.includes(m.slug)).length;

  function exportProgress() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fullstack-universe-progress.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <h1 className="editorial-h1">Learner Progress</h1>
      <p className="subtitle-text">
        Separates visited lessons, practiced attempts, verified exercise checks, and mastered modules.
      </p>

      <div className="cards-grid" style={{ marginBottom: 'var(--space-14)' }}>
        <div className="paper-card">
          <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>Visited</h2>
          <p className="editorial-h1">{state.visitedModules.length} / {CURRICULUM_MANIFEST.totalModules}</p>
        </div>
        <div className="paper-card">
          <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>Practiced Exercises</h2>
          <p className="editorial-h1">{state.practicedExercises.length} / {CURRICULUM_MANIFEST.totalExercises}</p>
        </div>
        <div className="paper-card">
          <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>Verified Exercises</h2>
          <p className="editorial-h1">{state.verifiedExercises.length} / {CURRICULUM_MANIFEST.totalExercises}</p>
        </div>
        <div className="paper-card">
          <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>Mastered Modules</h2>
          <p className="editorial-h1">{state.completedModules.length} / {CURRICULUM_MANIFEST.totalModules}</p>
          <p className="subtitle-text">
            Frontend: {feMastered}/{CURRICULUM_MANIFEST.frontendModules} · Backend: {beMastered}/{CURRICULUM_MANIFEST.backendModules}
          </p>
        </div>
      </div>

      <div className="pill-row">
        <Link href="/frontend" className="btn-paper btn-positive">Frontend Path →</Link>
        <Link href="/backend" className="btn-paper btn-positive">Backend Path →</Link>
        <button type="button" className="btn-paper" onClick={exportProgress}>Export Progress JSON</button>
        <button type="button" className="btn-paper btn-danger" onClick={resetProgress}>Reset Local Progress</button>
      </div>
    </div>
  );
}
