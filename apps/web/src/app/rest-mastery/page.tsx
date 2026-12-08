import React from 'react';
import Link from 'next/link';
import { CURRICULUM_MODULES } from '@api-universe/curriculum';

export default function RestMasteryPage() {
  const restModules = CURRICULUM_MODULES.filter((m) => m.levelId === 2 || m.levelId === 5);
  return (
    <div>
      <h1 className="editorial-h1">REST Mastery Track (L2 + L5)</h1>
      <p className="subtitle-text">
        From resource modeling and status codes to ETags, Idempotency-Key replay, rate limiting, and RFC 9457.
      </p>
      <div className="cards-grid">
        {restModules.map((mod) => (
          <article key={mod.slug} className="paper-card">
            <span className="pill pill-mono">Module {mod.id}</span>
            <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>{mod.title}</h2>
            <p className="subtitle-text">{mod.subtitle}</p>
            <Link href={`/modules/${mod.slug}`} className="btn-paper btn-positive">
              Open Module →
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
