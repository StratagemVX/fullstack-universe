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
        <div className="paper-card">
          <p className="subtitle-text">No bookmarked lessons yet. Open any Frontend or Backend module and click Bookmark.</p>
          <Link href="/frontend" className="btn-paper btn-positive">Explore Frontend Path →</Link>
        </div>
      ) : (
        <div className="cards-grid">
          {state.bookmarks.map((bm) => {
            const mod = getModuleBySlug(bm.slug);
            const href = mod ? `/${mod.path}/${mod.slug}` : `/modules/${bm.slug}`;
            return (
              <div key={bm.slug} className="paper-card">
                <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>{mod?.title ?? bm.slug}</h2>
                <div className="pill-row">
                  <Link href={href} className="btn-paper btn-positive">Resume →</Link>
                  <button type="button" className="btn-paper" onClick={() => toggleBookmark(bm.slug)}>Remove</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
