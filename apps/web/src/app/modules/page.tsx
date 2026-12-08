'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { CURRICULUM_LEVELS, CURRICULUM_MODULES } from '@api-universe/curriculum';
import { useLearner } from '@/components/LearnerProvider';

export default function ModulesIndexPage() {
  const { state } = useLearner();
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<number | 'all'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURRICULUM_MODULES.filter((m) => {
      if (levelFilter !== 'all' && m.levelId !== levelFilter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.slug.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, levelFilter]);

  return (
    <div>
      <h1 className="editorial-h1">All 120 Curriculum Modules</h1>
      <p className="subtitle-text">
        Showing {filtered.length} of {CURRICULUM_MODULES.length} modules ({state.completedModules.length} completed).
      </p>

      <div className="viz-toolbar">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by title, slug, or tag..."
          className="input-paper"
          style={{ minWidth: '260px', flex: '1 1 260px' }}
        />
        <select
          aria-label="Filter by level"
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
          className="select-paper"
        >
          <option value="all">All 12 Levels</option>
          {CURRICULUM_LEVELS.map((l) => (
            <option key={l.id} value={l.id}>
              {l.code}: {l.title}
            </option>
          ))}
        </select>
      </div>

      <div className="cards-grid">
        {filtered.map((mod) => {
          const done = state.completedModules.includes(mod.slug);
          return (
            <article key={mod.slug} className="paper-card">
              <div className="pill-row">
                <span className="pill pill-mono">#{mod.id}</span>
                <span className="pill">{mod.difficulty}</span>
                <span className="pill">{mod.diagramType}</span>
                {done && <span className="pill pill-progress">Done</span>}
              </div>
              <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>{mod.title}</h2>
              <p className="subtitle-text">{mod.subtitle}</p>
              <Link href={`/modules/${mod.slug}`} className="btn-paper btn-positive">
                Open Module →
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
