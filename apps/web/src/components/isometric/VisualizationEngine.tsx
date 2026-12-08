'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { CurriculumModule, DiagramStep, DiagramType, HttpMethod } from '@api-universe/curriculum';
import { resolveStaggeredLayout } from './DiagramLayoutEngine';
import { IsometricScene, type IsoSceneEdge, type IsoSceneNodeWithScreen } from './IsometricScene';
import { useLearner } from '../LearnerProvider';

const HTTP_FAMILIES = new Set<DiagramType>(['client-server', 'http-lifecycle']);

const INTERNAL_STAGES = ['1. Route Match', '2. Validate', '3. Handler', '4. Serialize'];

export function VisualizationEngine({
  module,
  depth = 'beginner',
  selectedMethod,
  onMethodChange,
}: {
  module: CurriculumModule;
  depth?: 'beginner' | 'developer' | 'architect';
  selectedMethod?: HttpMethod;
  onMethodChange?: (m: HttpMethod) => void;
}) {
  const { state, syncSession } = useLearner();
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [packetPaused, setPacketPaused] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);
  const [internalMethod, setInternalMethod] = useState<HttpMethod>(module.liveRequest.method);
  const [semanticZoom, setSemanticZoom] = useState<'server' | 'database' | null>(null);

  useEffect(() => {
    setStepIndex(0);
    setPlaying(false);
    setPacketPaused(false);
    setSemanticZoom(null);
    setInternalMethod(module.liveRequest.method);
  }, [module.slug, module.liveRequest.method]);

  const activeMethod = selectedMethod ?? internalMethod;
  const setActiveMethod = (m: HttpMethod) => {
    setInternalMethod(m);
    onMethodChange?.(m);
  };

  // Single source of truth: steps come directly from stepsByMethod[activeMethod]
  const steps = module.stepsByMethod[activeMethod] ?? module.steps;
  const currentStep: DiagramStep = steps[stepIndex] ?? steps[0];
  const isHttpMode = HTTP_FAMILIES.has(module.diagramType) && module.path === 'backend';

  useEffect(() => {
    syncSession({
      moduleSlug: module.slug,
      title: module.title,
      stepIndex,
      method: activeMethod,
      diagramType: module.diagramType,
    });
  }, [module.slug, module.title, stepIndex, activeMethod, module.diagramType, syncSession]);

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
    }, 1800 / speed);
    return () => clearInterval(timer);
  }, [playing, steps.length, speed]);

  const handlePlayerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(target.tagName) || target.closest('#platform-directory'))
    ) {
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPacketPaused(false);
      setStepIndex((i) => Math.min(steps.length - 1, i + 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPacketPaused(false);
      setStepIndex((i) => Math.max(0, i - 1));
    } else if (e.key === ' ') {
      e.preventDefault();
      setPlaying((p) => {
        const next = !p;
        setPacketPaused(!next);
        return next;
      });
    } else if (e.key.toLowerCase() === 'r') {
      e.preventDefault();
      setPacketPaused(false);
      setReplayKey((k) => k + 1);
    }
  };

  const { nodes, edges } = useMemo(() => {
    if (semanticZoom === 'server') {
      const zoomNodes = resolveStaggeredLayout([
        { id: 'z-listener', label: 'Listener', sublabel: 'TCP :4000', icon: 'router', wx: 0, wy: 0, surface: 'processing', active: true },
        { id: 'z-mw', label: 'Router & Middleware', sublabel: 'Auth + Schema', icon: 'middleware', wx: 0, wy: 0, surface: 'supporting' },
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
      const isReturn = stepIndex === steps.length - 1;
      const arrivalBadge = isReturn
        ? `${activeMethod === 'POST' ? '201 Created' : '200 OK'} · ${module.acceptanceCheck.slice(0, 18)}`
        : `${activeMethod} ${module.liveRequest.path}`;
      const fixedNodes: IsoSceneNodeWithScreen[] = [
        {
          id: 'http-client',
          label: 'Browser',
          sublabel: isReturn ? 'UI Repainted' : 'Origin Client',
          icon: 'laptop',
          wx: -2.15,
          wy: 0.55,
          surface: stepIndex === 0 || isReturn ? 'positive' : 'neutral',
          topPill: stepIndex === 0 || isReturn ? arrivalBadge : undefined,
          screenText: currentStep.screenPreview?.title ?? (isReturn ? '200 OK JSON' : 'Ready'),
          active: stepIndex === 0 || isReturn,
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
          from: isReturn ? 'http-server' : 'http-client',
          to: isReturn ? 'http-client' : 'http-server',
          caption: arrivalBadge,
          status: 'active',
          kind: isReturn ? 'response' : 'request',
          elbowWorld: { x: 0.65, y: 0.65, z: 0.06 },
        },
      ];
      return { nodes: fixedNodes, edges: fixedEdges };
    }

    const actorNames = Array.from(new Set(steps.flatMap((s) => [s.actor, s.target])));
    const rawNodes: IsoSceneNodeWithScreen[] = actorNames.map((name, idx) => {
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
                : lower.includes('test')
                  ? 'test-runner'
                  : lower.includes('dom') || lower.includes('css')
                    ? 'dom-tree'
                    : lower.includes('browser') || lower.includes('client') || lower.includes('application')
                      ? 'laptop'
                      : 'server';

      const isActive = currentStep.actor === name || currentStep.target === name;
      return {
        id: `actor-${idx}`,
        label: name,
        sublabel: isActive && depth !== 'beginner' ? currentStep.operation : undefined,
        icon,
        wx: 0,
        wy: 0,
        surface: isActive ? currentStep.stateSurface : 'neutral',
        screenText: icon === 'laptop' ? currentStep.screenPreview?.title : undefined,
        active: isActive,
        clickable: icon === 'server' || icon === 'database',
      };
    });

    const laidOut = resolveStaggeredLayout(rawNodes, 32);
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
        kind: currentStep.direction === 'response' ? 'response' : 'request',
      });
    }

    return { nodes: laidOut, edges: multiEdges };
  }, [semanticZoom, isHttpMode, stepIndex, steps, module.liveRequest.path, module.acceptanceCheck, activeMethod, currentStep]);

  const nextStep = steps[stepIndex + 1];

  return (
    <div className="viz-engine-grid" tabIndex={-1} onKeyDown={handlePlayerKeyDown}>
      <div className="viz-canvas-col">
        <div className="viz-toolbar">
          <div className="viz-badges">
            <span className="pill">{module.diagramType}</span>
            <span className="pill pill-mono">Mode: Simulation</span>
            {Object.entries(currentStep.metrics ?? {}).map(([k, v]) => (
              <span key={k} className="pill pill-mono">
                {k}: {v}
              </span>
            ))}
          </div>
          <div className="viz-controls">
            {module.path === 'backend' && (
              <label className="method-select-label">
                Method:{' '}
                <select
                  aria-label="HTTP Method"
                  value={activeMethod}
                  onChange={(e) => setActiveMethod(e.target.value as HttpMethod)}
                  className="select-paper"
                >
                  {module.supportedMethods.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <select
              aria-label="Playback speed"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value) as 0.5 | 1 | 2)}
              className="select-paper"
            >
              <option value={0.5}>0.5x</option>
              <option value={1}>1x</option>
              <option value={2}>2x</option>
            </select>
            <button
              type="button"
              className="btn-paper"
              onClick={() => {
                setPacketPaused(false);
                setReplayKey((k) => k + 1);
              }}
            >
              Replay step
            </button>
            <button
              type="button"
              className="btn-paper"
              onClick={() => {
                setPacketPaused(false);
                setStepIndex(0);
              }}
            >
              Restart lesson
            </button>
            <button
              type="button"
              className="btn-paper"
              onClick={() =>
                setPlaying((p) => {
                  const next = !p;
                  setPacketPaused(!next);
                  return next;
                })
              }
            >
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
          playbackSpeed={speed}
          paused={packetPaused}
          replayNonce={replayKey}
          semanticZoomParentLabel={semanticZoom ? module.title : null}
          onExitSemanticZoom={() => setSemanticZoom(null)}
          onNodeClick={(node) => {
            if (node.icon === 'database') setSemanticZoom('database');
            else if (node.icon === 'server') setSemanticZoom('server');
          }}
          linearFallbackSteps={steps.map((s) => ({ label: s.label, detail: s.detail }))}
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
          {currentStep.operation && depth !== 'beginner' && (
            <span className="pill pill-mono">{currentStep.operation}</span>
          )}
        </div>

        <h3 className="inspector-title">{currentStep.label}</h3>
        <p className="inspector-detail">{currentStep.detail}</p>

        {currentStep.screenPreview && (
          <div className="callout-box callout-positive">
            <strong>BROWSER / OUTPUT PREVIEW:</strong>
            <pre className="code-block" style={{ marginTop: '6px' }}>{currentStep.screenPreview.content}</pre>
          </div>
        )}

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
            Back
          </button>
          <button
            type="button"
            className="btn-paper btn-positive"
            disabled={stepIndex >= steps.length - 1}
            onClick={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
          >
            {nextStep ? `Next: ${nextStep.label.slice(0, 22)}` : 'Completed'}
          </button>
        </div>
      </aside>
    </div>
  );
}
