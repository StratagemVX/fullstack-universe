'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { CurriculumModule, DiagramStep, DiagramType } from '@api-universe/curriculum';
import { resolveStaggeredLayout, type IsoSceneNode } from './DiagramLayoutEngine';
import { IsometricScene, type IsoSceneEdge } from './IsometricScene';
import { useLearner } from '../LearnerProvider';

const HTTP_FAMILIES = new Set<DiagramType>(['client-server', 'http-lifecycle']);

const INTERNAL_STAGES = [
  '1. Route Match',
  '2. Validate',
  '3. Handler',
  '4. Serialize',
];

export function VisualizationEngine({ module }: { module: CurriculumModule }) {
  const { state, syncSession } = useLearner();
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [method, setMethod] = useState<string>(module.liveRequest.method);
  const [semanticZoom, setSemanticZoom] = useState<'server' | 'database' | null>(null);

  const steps = module.steps;
  const currentStep: DiagramStep = steps[stepIndex] ?? steps[0];
  const isHttpMode = HTTP_FAMILIES.has(module.diagramType);

  useEffect(() => {
    syncSession({
      moduleSlug: module.slug,
      title: module.title,
      stepIndex,
      method,
      diagramType: module.diagramType,
    });
  }, [module.slug, module.title, stepIndex, method, module.diagramType, syncSession]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setStepIndex((prev) => {
        if (prev + 1 >= steps.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => clearInterval(timer);
  }, [playing, steps.length]);

  // Keyboard controls: ArrowLeft / ArrowRight / Space / R (suppressed inside INPUT/TEXTAREA/SELECT/#platform-directory)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.closest('#platform-directory'))
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setStepIndex((i) => Math.min(steps.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setStepIndex((i) => Math.max(0, i - 1));
      } else if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        setStepIndex(0);
        setPlaying(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [steps.length]);

  const { nodes, edges } = useMemo(() => {
    if (semanticZoom === 'server') {
      const zoomNodes = resolveStaggeredLayout([
        { id: 'z-listener', label: 'Listener', sublabel: 'TCP :4000', icon: 'router', wx: 0, wy: 0, surface: 'processing', active: true },
        { id: 'z-mw', label: 'Router & Middleware', sublabel: 'CORS + Auth', icon: 'middleware', wx: 0, wy: 0, surface: 'supporting' },
        { id: 'z-ctrl', label: 'Controller & Service', sublabel: 'Domain Logic', icon: 'server', wx: 0, wy: 0, surface: 'positive' },
        { id: 'z-repo', label: 'Repository', sublabel: 'SQLite ACID', icon: 'database', wx: 0, wy: 0, surface: 'database' },
      ]);
      const zoomEdges: IsoSceneEdge[] = [
        { id: 'ze-1', from: 'z-listener', to: 'z-mw', caption: 'HTTP Parse', status: 'completed', kind: 'request' },
        { id: 'ze-2', from: 'z-mw', to: 'z-ctrl', caption: 'Validated DTO', status: 'active', kind: 'request' },
        { id: 'ze-3', from: 'z-ctrl', to: 'z-repo', caption: 'SQL Query', status: 'pending', kind: 'request' },
      ];
      return { nodes: zoomNodes, edges: zoomEdges };
    }

    if (semanticZoom === 'database') {
      const zoomNodes = resolveStaggeredLayout([
        { id: 'db-pool', label: 'Connection Pool', sublabel: 'PRAGMA FK=ON', icon: 'middleware', wx: 0, wy: 0, surface: 'processing', active: true },
        { id: 'db-btree', label: 'B-Tree Index Scan', sublabel: 'O(log N)', icon: 'cache', wx: 0, wy: 0, surface: 'supporting' },
        { id: 'db-acid', label: 'ACID Commit', sublabel: 'WAL Sync', icon: 'database', wx: 0, wy: 0, surface: 'database' },
      ]);
      const zoomEdges: IsoSceneEdge[] = [
        { id: 'dbe-1', from: 'db-pool', to: 'db-btree', caption: 'Lookup Key', status: 'active', kind: 'request' },
        { id: 'dbe-2', from: 'db-btree', to: 'db-acid', caption: 'Row Lock + Commit', status: 'pending', kind: 'response' },
      ];
      return { nodes: zoomNodes, edges: zoomEdges };
    }

    if (isHttpMode) {
      const arrivalBadge =
        stepIndex === steps.length - 1
          ? `200 OK · ${module.liveRequest.path === '/api/health' ? 'healthy' : 'ok'}`
          : `${method} ${module.liveRequest.path}`;
      const fixedNodes: IsoSceneNode[] = [
        {
          id: 'http-client',
          label: 'Client',
          sublabel: 'Browser Laptop',
          icon: 'laptop',
          wx: -2.15,
          wy: 0.55,
          surface: stepIndex === 0 || stepIndex === steps.length - 1 ? 'positive' : 'neutral',
          topPill: stepIndex === 0 || stepIndex === steps.length - 1 ? arrivalBadge : undefined,
          active: stepIndex === 0 || stepIndex === steps.length - 1,
        },
        {
          id: 'http-server',
          label: 'API Server',
          sublabel: module.liveRequest.path,
          icon: 'server',
          wx: 1.95,
          wy: -0.55,
          surface: stepIndex === 1 || stepIndex === 2 ? 'processing' : 'supporting',
          active: stepIndex === 1 || stepIndex === 2,
          clickable: true,
        },
      ];
      const fixedEdges: IsoSceneEdge[] = [
        {
          id: 'http-cable',
          from: stepIndex === steps.length - 1 ? 'http-server' : 'http-client',
          to: stepIndex === steps.length - 1 ? 'http-client' : 'http-server',
          caption: arrivalBadge,
          status: 'active',
          kind: stepIndex === steps.length - 1 ? 'response' : 'request',
          elbowWorld: { x: 0.65, y: 0.65, z: 0.06 },
        },
      ];
      return { nodes: fixedNodes, edges: fixedEdges };
    }

    // Multi-actor Staggered Zigzag Topology
    const actorNames = Array.from(new Set(steps.flatMap((s) => [s.actor, s.target])));
    const rawNodes: IsoSceneNode[] = actorNames.map((name, idx) => {
      const lower = name.toLowerCase();
      const icon = lower.includes('dns')
        ? 'dns'
        : lower.includes('router') || lower.includes('transport')
          ? 'router'
          : lower.includes('db') || lower.includes('database') || lower.includes('sqlite')
            ? 'database'
            : lower.includes('cache')
              ? 'cache'
              : lower.includes('queue') || lower.includes('event')
                ? 'queue'
                : lower.includes('browser') || lower.includes('client') || lower.includes('application')
                  ? 'laptop'
                  : 'server';

      const isActive = currentStep.actor === name || currentStep.target === name;
      return {
        id: `actor-${idx}`,
        label: name,
        sublabel: isActive ? currentStep.operation : undefined,
        icon,
        wx: 0,
        wy: 0,
        surface: isActive ? currentStep.stateSurface : 'neutral',
        active: isActive,
        clickable: icon === 'server' || icon === 'database',
      };
    });

    const laidOut = resolveStaggeredLayout(rawNodes, 32);
    const idByName = new Map(laidOut.map((n) => [n.label, n.id]));
    const multiEdges: IsoSceneEdge[] = [];
    for (let i = 0; i < laidOut.length - 1; i++) {
      const from = laidOut[i];
      const to = laidOut[i + 1];
      const isStepEdge =
        (from.label === currentStep.actor && to.label === currentStep.target) ||
        (to.label === currentStep.actor && from.label === currentStep.target);
      multiEdges.push({
        id: `edge-${i}`,
        from: from.id,
        to: to.id,
        caption: isStepEdge ? currentStep.label : undefined,
        status: isStepEdge ? 'active' : i < stepIndex ? 'completed' : 'pending',
        kind: 'request',
      });
    }
    if (multiEdges.length === 0 && laidOut.length >= 2) {
      multiEdges.push({
        id: 'edge-fallback',
        from: laidOut[0].id,
        to: laidOut[1].id,
        caption: currentStep.label,
        status: 'active',
        kind: 'request',
      });
    }

    return { nodes: laidOut, edges: multiEdges };
  }, [semanticZoom, isHttpMode, stepIndex, steps, module.liveRequest.path, method, currentStep]);

  return (
    <div className="viz-engine-grid">
      <div className="viz-canvas-col">
        <div className="viz-toolbar">
          <div className="viz-badges">
            <span className="pill">{module.diagramType}</span>
            {Object.entries(currentStep.metrics ?? {}).map(([k, v]) => (
              <span key={k} className="pill pill-mono">
                {k}: {v}
              </span>
            ))}
          </div>
          <div className="viz-controls">
            {isHttpMode && (
              <label className="method-select-label">
                Method:{' '}
                <select
                  aria-label="HTTP Method"
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="select-paper"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="PATCH">PATCH</option>
                  <option value="DELETE">DELETE</option>
                </select>
              </label>
            )}
            <button type="button" className="btn-paper" onClick={() => setPlaying((p) => !p)}>
              {playing ? 'Pause' : 'Play'}
            </button>
          </div>
        </div>

        <IsometricScene
          nodes={nodes}
          edges={edges}
          ariaLabel={`${module.title} step ${stepIndex + 1} diagram`}
          description={currentStep.detail}
          reducedMotion={state.reducedMotion}
          semanticZoomParentLabel={semanticZoom ? module.title : null}
          onExitSemanticZoom={() => setSemanticZoom(null)}
          onNodeClick={(node) => {
            if (node.icon === 'database') setSemanticZoom('database');
            else if (node.icon === 'server') setSemanticZoom('server');
          }}
        />

        {isHttpMode && !semanticZoom && (
          <div className="cutaway-bar" aria-label="Inside API Server Cutaway">
            <span className="cutaway-title">Inside API Server:</span>
            {INTERNAL_STAGES.map((stage, idx) => (
              <span key={stage} className={`cutaway-stage ${idx === stepIndex ? 'is-active' : ''}`}>
                {stage}
              </span>
            ))}
          </div>
        )}
      </div>

      <aside className="viz-inspector-col">
        <div className="inspector-header">
          <span className="pill pill-mono">
            STEP {stepIndex + 1} / {steps.length}
          </span>
          {currentStep.operation && <span className="pill pill-mono">{currentStep.operation}</span>}
        </div>

        <h3 className="inspector-title">{currentStep.label}</h3>
        <p className="inspector-detail">{currentStep.detail}</p>

        {currentStep.whyItMatters && (
          <div className="callout-box callout-supporting">
            <strong>WHY IT MATTERS:</strong> {currentStep.whyItMatters}
          </div>
        )}

        {currentStep.stateChanges && currentStep.stateChanges.length > 0 && (
          <div className="callout-box callout-neutral">
            <strong>WHAT CHANGED:</strong>
            <ul className="state-change-list">
              {currentStep.stateChanges.map((sc, i) => (
                <li key={i}>{sc}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="step-nav-buttons">
          <button
            type="button"
            className="btn-paper"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
          >
            |&lt; Back
          </button>
          <button
            type="button"
            className="btn-paper btn-positive"
            disabled={stepIndex >= steps.length - 1}
            onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
          >
            Next &gt;|
          </button>
        </div>
      </aside>
    </div>
  );
}
