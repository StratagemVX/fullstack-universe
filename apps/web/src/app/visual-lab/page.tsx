'use client';

import React, { useMemo, useState } from 'react';
import { CURRICULUM_MODULES, DIAGRAM_FAMILIES, type DiagramType } from '@api-universe/curriculum';
import { VisualizationEngine } from '@/components/isometric/VisualizationEngine';

export default function VisualLabPage() {
  const [selectedFamily, setSelectedFamily] = useState<DiagramType>('network-topology');

  const matchingModule = useMemo(() => {
    return (
      CURRICULUM_MODULES.find((m) => m.diagramType === selectedFamily) ??
      CURRICULUM_MODULES[0]
    );
  }, [selectedFamily]);

  return (
    <div>
      <h1 className="editorial-h1">Visual Lab — 17 Isometric Diagram Families</h1>
      <p className="subtitle-text">
        Every diagram family routes through DiagramLayoutEngine.ts for zero-collision staggered placement and leader-line captions.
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

      <VisualizationEngine module={{ ...matchingModule, diagramType: selectedFamily }} />
    </div>
  );
}
