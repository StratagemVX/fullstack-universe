'use client';

import React, { useMemo, useState } from 'react';
import type { IsoActorIcon } from '@api-universe/curriculum';
import { resolveStaggeredLayout, type IsoSceneNode } from '@/components/isometric/DiagramLayoutEngine';
import { IsometricScene, type IsoSceneEdge } from '@/components/isometric/IsometricScene';

const PRESETS: Array<{ label: string; icon: IsoActorIcon }> = [
  { label: 'API Gateway', icon: 'gateway' },
  { label: 'Auth Service', icon: 'auth' },
  { label: 'Worker Node', icon: 'server' },
  { label: 'Read Cache', icon: 'cache' },
  { label: 'Event Queue', icon: 'queue' },
  { label: 'SQLite DB', icon: 'database' },
];

export default function ArchitectureBuilderPage() {
  const [items, setItems] = useState<Array<{ id: string; label: string; icon: IsoActorIcon }>>([
    { id: 'b-1', label: 'Client', icon: 'laptop' },
    { id: 'b-2', label: 'API Gateway', icon: 'gateway' },
    { id: 'b-3', label: 'SQLite DB', icon: 'database' },
  ]);

  const { nodes, edges } = useMemo(() => {
    const raw: IsoSceneNode[] = items.map((item, idx) => ({
      id: item.id,
      label: item.label,
      icon: item.icon,
      wx: 0,
      wy: 0,
      surface: idx === 0 ? 'positive' : idx === items.length - 1 ? 'database' : 'processing',
      active: idx === 1,
    }));
    const laidOut = resolveStaggeredLayout(raw, 32);
    const builtEdges: IsoSceneEdge[] = [];
    for (let i = 0; i < laidOut.length - 1; i++) {
      builtEdges.push({
        id: `ab-e-${i}`,
        from: laidOut[i].id,
        to: laidOut[i + 1].id,
        caption: `Hop ${i + 1}`,
        status: 'active',
        kind: 'request',
      });
    }
    return { nodes: laidOut, edges: builtEdges };
  }, [items]);

  return (
    <div>
      <h1 className="editorial-h1">Architecture Builder</h1>
      <p className="subtitle-text">
        Add nodes to compose a custom topology—DiagramLayoutEngine automatically places them with ≥32px clearance.
      </p>
      <div className="pill-row">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            className="btn-paper"
            onClick={() => setItems((prev) => [...prev, { id: `b-${Date.now()}-${prev.length}`, label: p.label, icon: p.icon }])}
          >
            + {p.label}
          </button>
        ))}
        <button
          type="button"
          className="btn-paper btn-danger"
          onClick={() => setItems((prev) => (prev.length > 2 ? prev.slice(0, -1) : prev))}
        >
          Remove Last
        </button>
      </div>
      <IsometricScene
        nodes={nodes}
        edges={edges}
        ariaLabel="Custom Architecture Builder Diagram"
        description="Interactive collision-free topology builder"
      />
    </div>
  );
}
