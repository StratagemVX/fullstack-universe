'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  computeBoundsViewBox,
  computeNodeScreenBounds,
  resolveEdgeCaptionPositions,
  type IsoSceneNode,
} from './DiagramLayoutEngine';
import { IsometricIcon } from './IsometricIcons';
import { buildIsoConnectionPath, getNodePortWorld, isoGroundDiamond, isoProject } from './projection';

export interface IsoSceneEdge {
  id: string;
  from: string;
  to: string;
  caption?: string;
  status: 'active' | 'completed' | 'pending';
  kind?: 'request' | 'response' | 'handshake' | 'error';
  elbowWorld?: { x: number; y: number; z?: number };
}

interface IsometricSceneProps {
  nodes: IsoSceneNode[];
  edges: IsoSceneEdge[];
  ariaLabel: string;
  description: string;
  reducedMotion?: boolean;
  onNodeClick?: (node: IsoSceneNode) => void;
  semanticZoomParentLabel?: string | null;
  onExitSemanticZoom?: () => void;
  footerRightHint?: string;
}

export function IsometricScene({
  nodes,
  edges,
  ariaLabel,
  description,
  reducedMotion = false,
  onNodeClick,
  semanticZoomParentLabel,
  onExitSemanticZoom,
  footerRightHint,
}: IsometricSceneProps) {
  const pathRefs = useRef<Record<string, SVGPathElement | null>>({});
  const [markerProgress, setMarkerProgress] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      setMarkerProgress(0.5);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      const t = ((now - start) % 1800) / 1800;
      setMarkerProgress(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, edges]);

  const sortedNodes = useMemo(() => {
    return [...nodes].sort((a, b) => a.wx + a.wy - (b.wx + b.wy));
  }, [nodes]);

  const computedEdges = useMemo(() => {
    return edges
      .map((edge) => {
        const fromNode = nodes.find((n) => n.id === edge.from);
        const toNode = nodes.find((n) => n.id === edge.to);
        if (!fromNode || !toNode) return null;
        const aWorld = getNodePortWorld(fromNode.icon, fromNode.wx, fromNode.wy, 'frontRight');
        const bWorld = getNodePortWorld(toNode.icon, toNode.wx, toNode.wy, 'bottomLeft');
        const { d, mid } = buildIsoConnectionPath(aWorld, bWorld, edge.elbowWorld);
        return { ...edge, d, mid };
      })
      .filter((e): e is NonNullable<typeof e> => e !== null);
  }, [edges, nodes]);

  const captions = useMemo(() => {
    const withCaptions = computedEdges
      .filter((e) => Boolean(e.caption))
      .map((e) => ({ id: e.id, text: e.caption!, midX: e.mid.x, midY: e.mid.y }));
    return resolveEdgeCaptionPositions(withCaptions, sortedNodes);
  }, [computedEdges, sortedNodes]);

  const viewBox = useMemo(() => {
    const extraPts = computedEdges.map((e) => e.mid);
    return computeBoundsViewBox(sortedNodes, captions, extraPts, 30);
  }, [sortedNodes, captions, computedEdges]);

  // Dynamic footer hint derived ONLY from actual clickable node labels (Anti-Pattern Guardrail #5)
  const clickableNames = sortedNodes.filter((n) => n.clickable).map((n) => n.label);
  const derivedHint =
    footerRightHint ??
    (clickableNames.length > 0
      ? `Click ${clickableNames.join(' or ')} to inspect internal pipeline`
      : 'Use step controls or keyboard arrows to step through');

  // Isometric grid lines
  const gridLines = useMemo(() => {
    const lines: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    for (let i = -5; i <= 5; i++) {
      const a1 = isoProject(i, -5, 0);
      const a2 = isoProject(i, 5, 0);
      lines.push({ x1: a1.x, y1: a1.y, x2: a2.x, y2: a2.y });
      const b1 = isoProject(-5, i, 0);
      const b2 = isoProject(5, i, 0);
      lines.push({ x1: b1.x, y1: b1.y, x2: b2.x, y2: b2.y });
    }
    return lines;
  }, []);

  return (
    <div className="iso-scene-frame" data-testid="isometric-scene">
      {semanticZoomParentLabel && onExitSemanticZoom && (
        <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--color-border-subtle)', background: 'var(--color-background-secondary)' }}>
          <button type="button" onClick={onExitSemanticZoom} className="btn-paper">
            ← Back to Architecture ({semanticZoomParentLabel})
          </button>
        </div>
      )}

      <svg
        viewBox={viewBox}
        role="img"
        aria-label={ariaLabel}
        style={{ width: '100%', height: 'auto', minHeight: '300px', maxHeight: '460px', display: 'block' }}
      >
        <desc>{description}</desc>

        {/* (1) Faint fading isometric grid */}
        <g opacity="0.32" stroke="var(--color-border-subtle)" strokeWidth="0.8">
          {gridLines.map((l, idx) => (
            <line key={idx} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
          ))}
        </g>

        {/* (2) Active floor diamonds */}
        <g>
          {sortedNodes.map((node) => {
            if (!node.active) return null;
            return (
              <polygon
                key={`floor-${node.id}`}
                points={isoGroundDiamond(node.wx, node.wy, 1.08)}
                fill="var(--color-surface-positive)"
                fillOpacity="0.4"
                stroke="var(--color-status-success)"
                strokeWidth="1.4"
                strokeDasharray="4 3"
              />
            );
          })}
        </g>

        {/* (3) Connection paths */}
        <g fill="none">
          {computedEdges.map((edge) => {
            const stroke =
              edge.status === 'active'
                ? edge.kind === 'error'
                  ? 'var(--color-text-danger)'
                  : 'var(--color-status-success)'
                : edge.status === 'completed'
                  ? 'var(--color-border-strong)'
                  : 'var(--color-border-subtle)';
            return (
              <path
                key={edge.id}
                ref={(el) => {
                  pathRefs.current[edge.id] = el;
                }}
                d={edge.d}
                stroke={stroke}
                strokeWidth={edge.status === 'active' ? 2.4 : 1.6}
                strokeDasharray={edge.status === 'pending' ? '5 4' : undefined}
                strokeLinecap="round"
              />
            );
          })}
        </g>

        {/* (4) Moving transfer markers via SVGPathElement.getPointAtLength() */}
        <g>
          {computedEdges
            .filter((e) => e.status === 'active')
            .map((edge) => {
              const el = pathRefs.current[edge.id];
              let pt = edge.mid;
              if (el && typeof el.getTotalLength === 'function') {
                const len = el.getTotalLength();
                if (len > 0) {
                  const p = el.getPointAtLength(len * markerProgress);
                  pt = { x: p.x, y: p.y };
                }
              }
              const fill =
                edge.kind === 'error'
                  ? 'var(--color-text-danger)'
                  : edge.kind === 'handshake'
                    ? 'var(--color-surface-processing)'
                    : 'var(--color-status-success)';
              return (
                <circle
                  key={`marker-${edge.id}`}
                  cx={pt.x}
                  cy={pt.y}
                  r="5.5"
                  fill={fill}
                  stroke="var(--color-text-primary)"
                  strokeWidth="1.4"
                />
              );
            })}
        </g>

        {/* (5) Painter-sorted 2.5D nodes (wx + wy) */}
        <g>
          {sortedNodes.map((node) => {
            const pos = isoProject(node.wx, node.wy, node.wz ?? 0);
            const bounds = computeNodeScreenBounds(node);
            const maxLen = Math.max(node.label.length, node.sublabel?.length ?? 0);
            const pillW = Math.max(124, maxLen * 7.6 + 24);
            const pillH = node.sublabel ? 38 : 26;
            const topAnchorY = pos.y - 68;

            return (
              <g
                key={node.id}
                data-iso-node={node.id}
                transform={`translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})`}
                style={{ cursor: node.clickable ? 'pointer' : 'default' }}
                onClick={() => node.clickable && onNodeClick?.(node)}
                role={node.clickable ? 'button' : undefined}
                tabIndex={node.clickable ? 0 : undefined}
                aria-label={node.clickable ? node.label : undefined}
                onKeyDown={(e) => {
                  if (node.clickable && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onNodeClick?.(node);
                  }
                }}
              >
                {/* Utilization bar */}
                {typeof node.utilizationPct === 'number' && (
                  <g transform={`translate(-34, ${topAnchorY - pos.y - 26})`}>
                    <rect width="52" height="8" rx="4" fill="var(--color-surface-neutral)" stroke="var(--color-text-primary)" strokeWidth="1" />
                    <rect width={Math.max(4, (52 * node.utilizationPct) / 100)} height="8" rx="4" fill="var(--color-status-success)" />
                    <text x="58" y="7" fontSize="10" fontFamily="var(--font-mono)" fill="var(--color-text-primary)">
                      {node.utilizationPct}%
                    </text>
                  </g>
                )}

                {/* Top pill */}
                {node.topPill && (
                  <g transform={`translate(0, ${topAnchorY - pos.y - 8})`}>
                    <rect
                      x={-Math.max(76, node.topPill.length * 4.2 + 18)}
                      y="-13"
                      width={Math.max(152, node.topPill.length * 8.4 + 36)}
                      height="24"
                      rx="6"
                      fill="var(--color-background-primary)"
                      stroke="var(--color-text-primary)"
                      strokeWidth="1.2"
                    />
                    <text
                      textAnchor="middle"
                      y="3"
                      fontSize="11"
                      fontFamily="var(--font-mono)"
                      fill="var(--color-text-primary)"
                    >
                      {node.topPill}
                    </text>
                  </g>
                )}

                <IsometricIcon icon={node.icon} surface={node.surface} />

                {/* Content-aware label pill */}
                <g transform={`translate(0, ${bounds.bottom - pos.y - pillH / 2 - 6})`}>
                  <rect
                    x={-pillW / 2}
                    y={-pillH / 2}
                    width={pillW}
                    height={pillH}
                    rx="6"
                    fill="var(--color-background-primary)"
                    stroke={node.active ? 'var(--color-status-success)' : 'var(--color-border-strong)'}
                    strokeWidth={node.active ? '1.6' : '1.2'}
                  />
                  <text
                    textAnchor="middle"
                    y={node.sublabel ? -3 : 4}
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="var(--font-mono)"
                    fill="var(--color-text-primary)"
                  >
                    {node.label}
                  </text>
                  {node.sublabel && (
                    <text
                      textAnchor="middle"
                      y="12"
                      fontSize="9.5"
                      fontFamily="var(--font-mono)"
                      fill="var(--color-text-secondary)"
                    >
                      {node.sublabel}
                    </text>
                  )}
                </g>
              </g>
            );
          })}
        </g>

        {/* (6) Collision-resolved edge captions & dashed leader lines */}
        <g>
          {captions.map((cap) => {
            const w = cap.box.right - cap.box.left;
            const h = cap.box.bottom - cap.box.top;
            return (
              <g key={`cap-${cap.id}`} data-iso-caption={cap.id}>
                {cap.needsLeader && (
                  <line
                    x1={cap.midX}
                    y1={cap.midY}
                    x2={cap.box.cx}
                    y2={cap.box.cy}
                    stroke="var(--color-border-default)"
                    strokeWidth="1.1"
                    strokeDasharray="3 3"
                  />
                )}
                <rect
                  x={cap.box.left}
                  y={cap.box.top}
                  width={w}
                  height={h}
                  rx="6"
                  fill="var(--color-surface-success)"
                  stroke="var(--color-border-strong)"
                  strokeWidth="1.2"
                />
                <text
                  x={cap.box.cx}
                  y={cap.box.cy + 4}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontFamily="var(--font-mono)"
                  fill="var(--color-text-primary)"
                >
                  {cap.text}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      <div className="iso-scene-footer">
        <div className="iso-legend">
          <span>
            <i className="dot dot-req" /> Request
          </span>
          <span>
            <i className="dot dot-res" /> Response
          </span>
          <span>
            <i className="dot dot-hs" /> Handshake
          </span>
        </div>
        <span className="iso-hint">{derivedHint}</span>
      </div>
    </div>
  );
}
