import React from 'react';
import Link from 'next/link';
import { CURRICULUM_LEVELS, getModulesByLevel } from '@api-universe/curriculum';

export default function RoadmapPage() {
  return (
    <div>
      <h1 className="editorial-h1">12-Level API Engineering Roadmap</h1>
      <p className="subtitle-text">
        Zero-to-Mastery progression across 120 modules, 240+ validated exercises, and 12 production capstones.
      </p>

      <div className="cards-grid">
        {CURRICULUM_LEVELS.map((level) => {
          const modules = getModulesByLevel(level.id);
          return (
            <section key={level.id} className="paper-card">
              <div className="pill-row">
                <span className="pill pill-mono">{level.code}</span>
                <span className="pill">{level.difficulty}</span>
                <span className="pill">
                  Modules {level.moduleRange[0]}–{level.moduleRange[1]}
                </span>
              </div>
              <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>{level.title}</h2>
              <p className="subtitle-text">{level.summary}</p>
              <div className="pill-row">
                {level.coreTopics.slice(0, 4).map((t) => (
                  <span key={t} className="pill">
                    {t}
                  </span>
                ))}
              </div>
              {modules[0] && (
                <Link href={`/modules/${modules[0].slug}`} className="btn-paper btn-positive">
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
