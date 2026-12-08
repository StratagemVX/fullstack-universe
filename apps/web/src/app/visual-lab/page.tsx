'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { CURRICULUM_MODULES, DIAGRAM_FAMILIES, type DiagramType } from '@api-universe/curriculum';
import { VisualizationEngine } from '@/components/isometric/VisualizationEngine';

export default function VisualLabPage() {
  const [selectedFamily, setSelectedFamily] = useState<DiagramType>('network-topology');

  const matchingModule = useMemo(() => {
    return CURRICULUM_MODULES.find((m) => m.diagramType === selectedFamily) ?? CURRICULUM_MODULES[0];
  }, [selectedFamily]);

  return (
    <div>
      <h1 className="editorial-h1">Visual Lab — {DIAGRAM_FAMILIES.length} Isometric Scene Families</h1>
      <p className="subtitle-text">
        Every scene family (17 API + 12 Frontend + 8 Testing &amp; Security = {DIAGRAM_FAMILIES.length}) uses DiagramLayoutEngine for collision-free placement and directional arrows.
      </p>

      <div className="pill-row" role="tablist" aria-label="Diagram Families">
        {DIAGRAM_FAMILIES.map((family) => (
          <button
            key={family}
            type="button"
            role="tab"
            aria-selected={selectedFamily === family}
            className={`btn-paper ${selectedFamily === family ? 'btn-positive' : ''}`}
            onClick={() => setSelectedFamily(family)}
          >
            {family}
          </button>
        ))}
      </div>

      <div className="callout-box callout-supporting" style={{ marginBottom: 'var(--space-12)' }}>
        <strong>Linked Lesson:</strong>{' '}
        <Link href={`/${matchingModule.path}/${matchingModule.slug}`} style={{ textDecoration: 'underline' }}>
          {matchingModule.title}
        </Link>{' '}
        — {matchingModule.visualExperiment}
      </div>

      <VisualizationEngine module={{ ...matchingModule, diagramType: selectedFamily }} />
    </div>
  );
}
