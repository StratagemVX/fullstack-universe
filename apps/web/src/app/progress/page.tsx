'use client';

import React from 'react';
import Link from 'next/link';
import { CURRICULUM_SUMMARY } from '@api-universe/curriculum';
import { useLearner } from '@/components/LearnerProvider';

export default function ProgressPage() {
  const { state } = useLearner();
  return (
    <div>
      <h1 className="editorial-h1">Learner Progress</h1>
      <div className="cards-grid">
        <div className="paper-card">
          <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>Modules Completed</h2>
          <p className="editorial-h1">{state.completedModules.length} / {CURRICULUM_SUMMARY.modules}</p>
          <Link href="/modules" className="btn-paper btn-positive">Browse Modules →</Link>
        </div>
        <div className="paper-card">
          <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>Validated Exercises</h2>
          <p className="editorial-h1">{state.completedExercises.length} / {CURRICULUM_SUMMARY.exercises}</p>
        </div>
        <div className="paper-card">
          <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>Bookmarks &amp; Notes</h2>
          <p className="editorial-h1">{state.bookmarks.length} saved · {Object.keys(state.notes).length} notes</p>
        </div>
      </div>
    </div>
  );
}
