import React from 'react';
import { ENCYCLOPEDIA_ENTRIES } from '@api-universe/curriculum';

export default function EncyclopediaPage() {
  return (
    <div>
      <h1 className="editorial-h1">API Engineering Encyclopedia</h1>
      <p className="subtitle-text">Authoritative deep-dives on HTTP, RFC 9457, WebSockets, OAuth 2.0 + PKCE, and OWASP API Top 10.</p>
      <div className="cards-grid">
        {ENCYCLOPEDIA_ENTRIES.map((entry) => (
          <article key={entry.slug} className="paper-card">
            <div className="pill-row">
              <span className="pill">{entry.category}</span>
              {entry.rfcOrStandard && <span className="pill pill-mono">{entry.rfcOrStandard}</span>}
            </div>
            <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>{entry.title}</h2>
            <p className="subtitle-text">{entry.summary}</p>
            <ul className="state-change-list">
              {entry.keyTakeaways.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
