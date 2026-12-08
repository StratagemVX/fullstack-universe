'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { getModulesByLevel, getModulesByPath, getTracksByPath, type PathKind } from '@api-universe/curriculum';
import { useLearner } from './LearnerProvider';

export function PathRoadmapView({ path }: { path: PathKind }) {
  const { state } = useLearner();
  const [query, setQuery] = useState('');
  const tracks = getTracksByPath(path);
  const allPathModules = getModulesByPath(path);

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return allPathModules.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.visualExperiment.toLowerCase().includes(q) ||
        m.acceptanceCheck.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }, [query, allPathModules]);

  const completedCount = allPathModules.filter((m) => state.completedModules.includes(m.slug)).length;

  return (
    <div>
      <nav aria-label="Breadcrumb" className="subtitle-text" style={{ marginBottom: '8px' }}>
        <Link href="/">Home</Link> &gt; <strong>{path === 'frontend' ? 'Frontend Path' : 'Backend Path'}</strong>
      </nav>

      <h1 className="editorial-h1">
        {path === 'frontend' ? 'Frontend Engineering Path (F01–F12)' : 'Backend Engineering Path (B01–B12)'}
      </h1>
      <p className="subtitle-text">
        {tracks.length} tracks · {allPathModules.length} modules · {completedCount}/{allPathModules.length} mastered.
      </p>

      <div className="viz-toolbar">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${path} modules (e.g. form submission, session expiry)...`}
          className="input-paper"
          style={{ flex: '1 1 280px' }}
        />
        <Link href={`/${path}/${allPathModules[0]?.slug ?? ''}`} className="btn-paper btn-positive">
          Start {path === 'frontend' ? 'F01.01' : 'B01.01'} →
        </Link>
      </div>

      {filteredModules ? (
        <div className="cards-grid">
          {filteredModules.map((mod) => (
            <article key={mod.id} className="paper-card">
              <span className="pill pill-mono">{mod.id}</span>
              <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>{mod.title}</h2>
              <p className="subtitle-text">
                Matches: {mod.visualExperiment} · Check: {mod.acceptanceCheck}
              </p>
              <Link href={`/${path}/${mod.slug}`} className="btn-paper btn-positive">
                Open Lesson →
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="cards-grid">
          {tracks.map((track) => {
            const mods = getModulesByLevel(track.id);
            const trackDone = mods.filter((m) => state.completedModules.includes(m.slug)).length;
            const capstoneSlug = `${track.code.toLowerCase()}-capstone`;
            return (
              <section key={track.code} className="paper-card">
                <div className="pill-row">
                  <span className="pill pill-mono">{track.code}</span>
                  <span className="pill">{track.difficulty}</span>
                  <span className="pill">{trackDone}/{mods.length} mastered</span>
                </div>
                <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>{track.title}</h2>
                <p className="subtitle-text">{track.outcome}</p>

                <details style={{ marginBottom: '10px' }}>
                  <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: 'var(--text-caption)' }}>
                    View all {mods.length} lessons in {track.code}
                  </summary>
                  <ol style={{ margin: '8px 0 0 18px', padding: 0, fontSize: 'var(--text-caption)' }}>
                    {mods.map((m) => {
                      const mastered = state.completedModules.includes(m.slug);
                      const visited = state.visitedModules.includes(m.slug);
                      return (
                        <li key={m.id} style={{ marginBottom: '4px' }}>
                          <Link href={`/${path}/${m.slug}`} style={{ textDecoration: 'underline' }}>
                            {m.title}
                          </Link>{' '}
                          {mastered ? '✓' : visited ? '· visited' : ''}
                        </li>
                      );
                    })}
                  </ol>
                </details>

                <div className="pill-row">
                  {mods[0] && (
                    <Link href={`/${path}/${mods[0].slug}`} className="btn-paper btn-positive">
                      Open {track.code} →
                    </Link>
                  )}
                  <Link href={`/projects/${capstoneSlug}`} className="btn-paper">
                    {track.code} Capstone →
                  </Link>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
