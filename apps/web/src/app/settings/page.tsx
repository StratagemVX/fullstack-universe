'use client';

import React from 'react';
import type { Difficulty } from '@api-universe/curriculum';
import { useLearner } from '@/components/LearnerProvider';

export default function SettingsPage() {
  const { state, setLearningMode, setReducedMotion } = useLearner();

  return (
    <div>
      <h1 className="editorial-h1">Settings &amp; Accessibility</h1>
      <div className="paper-card" style={{ maxWidth: '540px' }}>
        <div style={{ marginBottom: 'var(--space-14)' }}>
          <label htmlFor="learning-mode" style={{ display: 'block', marginBottom: '6px', fontWeight: 700 }}>
            Default Depth Mode
          </label>
          <select
            id="learning-mode"
            value={state.learningMode}
            onChange={(e) => setLearningMode(e.target.value as Difficulty)}
            className="select-paper"
          >
            <option value="beginner">Beginner (Analogies)</option>
            <option value="developer">Developer (Implementation)</option>
            <option value="architect">Architect (System Tradeoffs)</option>
          </select>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={state.reducedMotion}
            onChange={(e) => setReducedMotion(e.target.checked)}
          />
          <span>Reduce 2.5D packet &amp; transition motion (persisted to localStorage)</span>
        </label>
      </div>
    </div>
  );
}
