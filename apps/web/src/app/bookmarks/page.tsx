'use client';

import React from 'react';
import Link from 'next/link';
import { getModuleBySlug } from '@api-universe/curriculum';
import { useLearner } from '@/components/LearnerProvider';

export default function BookmarksPage() {
  const { state, toggleBookmark } = useLearner();
  return (
    <div>
      <h1 className="editorial-h1">Bookmarks</h1>
      {state.bookmarks.length === 0 ? (
        <p className="subtitle-text">No bookmarked modules yet. Open any module and click Bookmark.</p>
      ) : (
        <div className="cards-grid">
          {state.bookmarks.map((slug) => {
            const mod = getModuleBySlug(slug);
            return (
              <div key={slug} className="paper-card">
                <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>{mod?.title ?? slug}</h2>
                <div className="pill-row">
                  <Link href={`/modules/${slug}`} className="btn-paper btn-positive">Open →</Link>
                  <button type="button" className="btn-paper" onClick={() => toggleBookmark(slug)}>Remove</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
