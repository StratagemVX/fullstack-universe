import React from 'react';
import Link from 'next/link';
import { CAPSTONE_PROJECTS } from '@api-universe/curriculum';

export default function ProjectsPage() {
  return (
    <div>
      <h1 className="editorial-h1">12 Production Capstone Projects</h1>
      <p className="subtitle-text">
        End-to-end architectural blueprints with contracts, relational schemas, and verification rubrics.
      </p>
      <div className="cards-grid">
        {CAPSTONE_PROJECTS.map((cap) => (
          <article key={cap.id} className="paper-card">
            <div className="pill-row">
              <span className="pill pill-mono">Capstone {cap.number}/12</span>
              <span className="pill">{cap.domain}</span>
            </div>
            <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>{cap.title}</h2>
            <p className="subtitle-text">{cap.summary}</p>
            <div className="callout-box callout-neutral">
              <strong>Contracts:</strong> {cap.contracts.join(' · ')}
            </div>
            <Link href={`/modules/${cap.id}`} className="btn-paper btn-positive">
              Open Blueprint →
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
