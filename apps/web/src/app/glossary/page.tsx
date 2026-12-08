'use client';

import React, { useMemo, useState } from 'react';
import { GLOSSARY_TERMS } from '@api-universe/curriculum';

export default function GlossaryPage() {
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return GLOSSARY_TERMS;
    return GLOSSARY_TERMS.filter(
      (t) =>
        t.term.toLowerCase().includes(query) ||
        t.definition.toLowerCase().includes(query) ||
        t.whenItMatters.toLowerCase().includes(query),
    );
  }, [q]);

  return (
    <div>
      <h1 className="editorial-h1">Full-Stack Glossary</h1>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search cookie, session, token, permission..."
        className="input-paper"
        style={{ marginBottom: 'var(--space-14)', width: 'min(420px, 100%)' }}
      />
      <div className="cards-grid">
        {filtered.map((item) => (
          <article key={item.term} className="paper-card">
            <span className="pill">{item.category}</span>
            <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>{item.term}</h2>
            <p className="subtitle-text">{item.definition}</p>
            <pre className="code-block">{item.example}</pre>
            <p style={{ fontSize: 'var(--text-caption)', marginTop: '8px' }}>
              <strong>When it matters:</strong> {item.whenItMatters}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
