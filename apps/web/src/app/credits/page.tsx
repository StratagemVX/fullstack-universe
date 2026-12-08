import React from 'react';
import Link from 'next/link';
import { CURRICULUM_MANIFEST } from '@api-universe/curriculum';

export default function CreditsPage() {
  return (
    <div>
      <h1 className="editorial-h1">Credits &amp; Attribution</h1>
      <p className="subtitle-text">
        Fullstack Universe creator metadata, interaction benchmark attribution, and curriculum provenance.
      </p>

      <div className="cards-grid">
        <section className="paper-card">
          <span className="pill">Creator</span>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>@the.suryaptraa</h2>
          <p className="subtitle-text">
            Author &amp; maintainer of Fullstack Universe ({CURRICULUM_MANIFEST.totalModules} modules, {CURRICULUM_MANIFEST.totalExercises} graded exercises, {CURRICULUM_MANIFEST.capstones} capstones).
          </p>
        </section>

        <section className="paper-card">
          <span className="pill">Interaction Benchmark</span>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>Designed to Scale</h2>
          <p className="subtitle-text">
            Interactive lesson design inspired by{' '}
            <a href="https://designed-to-scale.vercel.app/" target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>
              Designed to Scale
            </a>
            , by Dilum Sanjaya (@DilumSanjaya).
          </p>
          <p className="subtitle-text">
            All copy, 2.5D SVG illustrations, Robotics Workshop scenarios, and UI code in Fullstack Universe are original.
          </p>
        </section>
      </div>

      <div style={{ marginTop: 'var(--space-14)' }}>
        <Link href="/" className="btn-paper btn-positive">← Back to Robotics Workshop</Link>
      </div>
    </div>
  );
}
