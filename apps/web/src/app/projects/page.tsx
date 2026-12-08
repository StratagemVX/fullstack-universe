import React from 'react';
import Link from 'next/link';
import { CAPSTONE_PROJECTS, CURRICULUM_MANIFEST } from '@api-universe/curriculum';

export default function ProjectsPage() {
  return (
    <div>
      <h1 className="editorial-h1">{CURRICULUM_MANIFEST.capstones} Track Capstones</h1>
      <p className="subtitle-text">
        One rubric-backed capstone per track (12 Frontend + 12 Backend), plus the integrated Robotics Workshop flagship.
      </p>
      <div className="cards-grid">
        {CAPSTONE_PROJECTS.map((cap) => (
          <article key={cap.id} className="paper-card">
            <div className="pill-row">
              <span className="pill pill-mono">Capstone {cap.number}/{CURRICULUM_MANIFEST.capstones}</span>
              <span className="pill">{cap.path}</span>
              <span className="pill">{cap.trackCode}</span>
            </div>
            <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>{cap.title}</h2>
            <p className="subtitle-text">{cap.summary}</p>
            <div className="callout-box callout-neutral">
              <strong>Rubric:</strong> {cap.rubric.join(' · ')}
            </div>
            <Link href={`/projects/${cap.id}`} className="btn-paper btn-positive">
              Open {cap.trackCode} Capstone →
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
