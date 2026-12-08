'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { CURRICULUM_LEVELS, CURRICULUM_MANIFEST, CURRICULUM_MODULES, type PathKind } from '@api-universe/curriculum';
import { useLearner } from '@/components/LearnerProvider';

export default function ModulesIndexPage() {
  const { state } = useLearner();
  const [query, setQuery] = useState('');
  const [pathFilter, setPathFilter] = useState<'all' | PathKind>('all');
  const [trackFilter, setTrackFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CURRICULUM_MODULES.filter((m) => {
      if (pathFilter !== 'all' && m.path !== pathFilter) return false;
      if (trackFilter !== 'all' && m.trackCode !== trackFilter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.slug.toLowerCase().includes(q) ||
        m.visualExperiment.toLowerCase().includes(q) ||
        m.acceptanceCheck.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, pathFilter, trackFilter]);

  return (
    <div>
      <h1 className="editorial-h1">All {CURRICULUM_MANIFEST.totalModules} Curriculum Modules</h1>
      <p className="subtitle-text">
        Showing {filtered.length} of {CURRICULUM_MANIFEST.totalModules} modules ({state.completedModules.length} mastered · {CURRICULUM_MANIFEST.frontendModules} Frontend + {CURRICULUM_MANIFEST.backendModules} Backend).
      </p>

      <div className="viz-toolbar">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search topic, experiment, or check..."
          className="input-paper"
          style={{ minWidth: '240px', flex: '1 1 240px' }}
        />
        <select
          aria-label="Filter by path"
          value={pathFilter}
          onChange={(e) => setPathFilter(e.target.value as 'all' | PathKind)}
          className="select-paper"
        >
          <option value="all">Both Paths ({CURRICULUM_MANIFEST.totalModules})</option>
          <option value="frontend">Frontend ({CURRICULUM_MANIFEST.frontendModules})</option>
          <option value="backend">Backend ({CURRICULUM_MANIFEST.backendModules})</option>
        </select>
        <select
          aria-label="Filter by track"
          value={trackFilter}
          onChange={(e) => setTrackFilter(e.target.value)}
          className="select-paper"
        >
          <option value="all">All {CURRICULUM_MANIFEST.tracks} Tracks</option>
          {CURRICULUM_LEVELS.map((l) => (
            <option key={l.code} value={l.code}>
              {l.code}: {l.title}
            </option>
          ))}
        </select>
      </div>

      <div className="cards-grid">
        {filtered.map((mod) => {
          const done = state.completedModules.includes(mod.slug);
          return (
            <article key={mod.id} className="paper-card">
              <div className="pill-row">
                <span className="pill pill-mono">{mod.id}</span>
                <span className="pill">{mod.path}</span>
                <span className="pill">{mod.diagramType}</span>
                {done && <span className="pill pill-progress">Mastered</span>}
              </div>
              <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>{mod.title}</h2>
              <p className="subtitle-text">{mod.visualExperiment} → {mod.acceptanceCheck}</p>
              <Link href={`/${mod.path}/${mod.slug}`} className="btn-paper btn-positive">
                Open Module →
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
