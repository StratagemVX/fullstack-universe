import React from 'react';
import Link from 'next/link';
import { CURRICULUM_LEVELS, getModulesByLevel } from '@api-universe/curriculum';

export default function RoadmapPage() {
  return (
    <div>
      <h1 className="editorial-h1">24-Track Fullstack Engineering Roadmap</h1>
      <p className="subtitle-text">
        12 Frontend tracks (F01–F12, 120 modules) + 12 Backend tracks (B01–B12, 120 modules) = 240 modules, 480+ graded exercises, and 24 capstones.
      </p>

      <div className="cards-grid">
        {CURRICULUM_LEVELS.map((level) => {
          const modules = getModulesByLevel(level.id);
          return (
            <section key={level.code} className="paper-card">
              <div className="pill-row">
                <span className="pill pill-mono">{level.code}</span>
                <span className="pill">{level.path}</span>
                <span className="pill">{level.difficulty}</span>
              </div>
              <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>{level.title}</h2>
              <p className="subtitle-text">{level.outcome}</p>
              <div className="pill-row">
                {level.coreTopics.slice(0, 4).map((t) => (
                  <span key={t} className="pill">
                    {t}
                  </span>
                ))}
              </div>
              {modules[0] && (
                <Link href={`/${level.path}/${modules[0].slug}`} className="btn-paper btn-positive">
                  Start {level.code} →
                </Link>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
