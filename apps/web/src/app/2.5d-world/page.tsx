'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ARCHITECTURE_LAYERS } from '@api-universe/curriculum';
import { resolveExistingCollisions, resolveStaggeredLayout, type IsoSceneNode } from '@/components/isometric/DiagramLayoutEngine';
import { IsometricScene, type IsoSceneEdge } from '@/components/isometric/IsometricScene';
import { useLearner } from '@/components/LearnerProvider';

export default function ArchitectureWorldPage() {
  const { state } = useLearner();
  const [layerIdx, setLayerIdx] = useState(0);
  const [mode, setMode] = useState<'guided' | 'explore'>('guided');
  const [search, setSearch] = useState('');
  const [zoomNode, setZoomNode] = useState<string | null>(null);

  const visibleLayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ARCHITECTURE_LAYERS;
    return ARCHITECTURE_LAYERS.filter(
      (l) => l.name.toLowerCase().includes(q) || l.purpose.toLowerCase().includes(q) || l.shortLabel.toLowerCase().includes(q),
    );
  }, [search]);

  const currentLayer = visibleLayers[layerIdx] ?? visibleLayers[0] ?? ARCHITECTURE_LAYERS[0];

  const { nodes, edges } = useMemo(() => {
    if (zoomNode) {
      const zNodes = resolveStaggeredLayout([
        { id: 'zn-1', label: 'Listener', sublabel: 'TCP/HTTP', icon: 'router', wx: 0, wy: 0, surface: 'processing', active: true },
        { id: 'zn-2', label: 'Router & Middleware', sublabel: 'Auth + Validation', icon: 'middleware', wx: 0, wy: 0, surface: 'supporting' },
        { id: 'zn-3', label: 'Controller & Service', sublabel: 'Domain Handler', icon: 'server', wx: 0, wy: 0, surface: 'positive' },
        { id: 'zn-4', label: 'Repository', sublabel: 'ACID Commit', icon: 'database', wx: 0, wy: 0, surface: 'database' },
      ]);
      const zEdges: IsoSceneEdge[] = [
        { id: 'ze-1', from: 'zn-1', to: 'zn-2', caption: 'Parse', status: 'completed', kind: 'request' },
        { id: 'ze-2', from: 'zn-2', to: 'zn-3', caption: 'Execute', status: 'active', kind: 'request' },
        { id: 'ze-3', from: 'zn-3', to: 'zn-4', caption: 'Persist', status: 'pending', kind: 'response' },
      ];
      return { nodes: zNodes, edges: zEdges };
    }

    const rawNodes: IsoSceneNode[] = currentLayer.nodes.map((n, i) => ({
      ...n,
      active: i === 0,
      clickable: n.icon === 'server' || n.icon === 'database',
    }));
    const laidOut = resolveExistingCollisions(rawNodes, 30);
    const layerEdges: IsoSceneEdge[] = currentLayer.edges.map((e, i) => ({
      id: `${currentLayer.id}-e-${i}`,
      from: e.from,
      to: e.to,
      caption: e.caption,
      status: 'active',
      kind: e.kind,
    }));
    return { nodes: laidOut, edges: layerEdges };
  }, [currentLayer, zoomNode]);

  return (
    <div>
      <h1 className="editorial-h1">Architecture layers — Microscopic 2.5D API World</h1>
      <p className="subtitle-text">
        Explore all 7 architectural abstraction layers in pure isometric 2.5D SVG—zero WebGL required. Switch between Guided Mode and Explore Mode, or click Web Server / Database nodes for semantic zoom.
      </p>

      <div className="viz-toolbar">
        <div className="viz-badges">
          <button
            type="button"
            className={`btn-paper ${mode === 'guided' ? 'btn-positive' : ''}`}
            onClick={() => setMode('guided')}
          >
            Guided Mode
          </button>
          <button
            type="button"
            className={`btn-paper ${mode === 'explore' ? 'btn-positive' : ''}`}
            onClick={() => setMode('explore')}
          >
            Explore Mode (Semantic Zoom)
          </button>
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setLayerIdx(0);
          }}
          placeholder="Search layer..."
          className="input-paper"
          aria-label="Search architecture layer"
        />
      </div>

      <div className="pill-row">
        {ARCHITECTURE_LAYERS.map((layer, idx) => (
          <button
            key={layer.id}
            type="button"
            className={`btn-paper ${currentLayer.id === layer.id ? 'btn-positive' : ''}`}
            onClick={() => {
              setLayerIdx(idx);
              setZoomNode(null);
            }}
          >
            {layer.shortLabel}
          </button>
        ))}
      </div>

      <div className="viz-engine-grid">
        <div className="viz-canvas-col">
          <IsometricScene
            nodes={nodes}
            edges={edges}
            ariaLabel={currentLayer.name}
            description={currentLayer.purpose}
            reducedMotion={state.reducedMotion}
            semanticZoomParentLabel={zoomNode}
            onExitSemanticZoom={() => setZoomNode(null)}
            onNodeClick={(node) => {
              if (mode === 'explore' || node.clickable) {
                setZoomNode(node.label);
              }
            }}
          />
        </div>

        <aside className="viz-inspector-col">
          <span className="pill pill-mono">Layer {currentLayer.layerNumber} of 7</span>
          <h2 className="inspector-title" style={{ marginTop: '8px' }}>{currentLayer.name}</h2>
          <p className="inspector-detail"><strong>Purpose:</strong> {currentLayer.purpose}</p>
          <pre className="code-block">{currentLayer.exampleTrace}</pre>
          <div className="callout-box callout-warning" style={{ marginTop: '10px' }}>
            <strong>Failure Modes:</strong> {currentLayer.failureModes.join(', ')}
          </div>
          <div className="step-nav-buttons">
            <button
              type="button"
              className="btn-paper"
              disabled={layerIdx === 0}
              onClick={() => setLayerIdx((i) => Math.max(0, i - 1))}
            >
              |&lt; Previous
            </button>
            <button
              type="button"
              className="btn-paper btn-positive"
              disabled={layerIdx >= visibleLayers.length - 1}
              onClick={() => setLayerIdx((i) => Math.min(visibleLayers.length - 1, i + 1))}
            >
              Next Layer (L{Math.min(7, currentLayer.layerNumber + 1)}) &gt;|
            </button>
          </div>
          <div style={{ marginTop: '12px' }}>
            <Link href={`/modules/${currentLayer.relatedModuleSlug}`} className="btn-paper">
              Related Lesson →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
