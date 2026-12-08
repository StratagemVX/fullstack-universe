import React from 'react';
import Link from 'next/link';
import { ENCYCLOPEDIA_ENTRIES } from '@api-universe/curriculum';

export default function EncyclopediaPage() {
  return (
    <div>
      <h1 className="editorial-h1">Full-Stack Engineering Encyclopedia</h1>
      <p className="subtitle-text">Browser, rendering, HTTP, database, testing, and security guides linked to working labs.</p>
      <div className="cards-grid">
        {ENCYCLOPEDIA_ENTRIES.map((entry) => (
          <article key={entry.slug} className="paper-card">
            <div className="pill-row">
              <span className="pill">{entry.category}</span>
              {entry.rfcOrStandard && <span className="pill pill-mono">{entry.rfcOrStandard}</span>}
            </div>
            <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>{entry.title}</h2>
            <p className="subtitle-text">{entry.summary}</p>
            <ul className="state-change-list" style={{ marginBottom: '10px' }}>
              {entry.keyTakeaways.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
            <Link href={entry.relatedPath} className="btn-paper btn-positive">Open Related Lab →</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
