'use client';

import React from 'react';
import Link from 'next/link';
import { useLearner } from '@/components/LearnerProvider';

export default function NotesPage() {
  const { state, setNote } = useLearner();
  const entries = Object.entries(state.notes).filter(([, v]) => v.trim().length > 0);
  return (
    <div>
      <h1 className="editorial-h1">Study Notes</h1>
      {entries.length === 0 ? (
        <p className="subtitle-text">No study notes yet. Add notes inside any module page.</p>
      ) : (
        <div className="cards-grid">
          {entries.map(([slug, content]) => (
            <div key={slug} className="paper-card">
              <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>{slug}</h2>
              <textarea
                aria-label={`Notes for ${slug}`}
                className="textarea-paper"
                value={content}
                onChange={(e) => setNote(slug, e.target.value)}
              />
              <Link href={`/modules/${slug}`} className="btn-paper" style={{ marginTop: '8px' }}>
                Open Module →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
