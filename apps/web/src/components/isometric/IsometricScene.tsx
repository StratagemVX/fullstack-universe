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

export interface IsoSceneNodeWithScreen extends IsoSceneNode {
  screenText?: string;
}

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
  nodes: IsoSceneNodeWithScreen[];
  edges: IsoSceneEdge[];
  ariaLabel: string;
  description: string;
  reducedMotion?: boolean;
  playbackSpeed?: 0.5 | 1 | 2;
  paused?: boolean;
  replayNonce?: number;
  onNodeClick?: (node: IsoSceneNodeWithScreen) => void;
  semanticZoomParentLabel?: string | null;
  onExitSemanticZoom?: () => void;
  footerRightHint?: string;
  linearFallbackSteps?: Array<{ label: string; detail: string }>;
}

const REQUEST_COLOR = '#254E79';
const RESPONSE_COLOR = 'var(--color-status-success)';
const HANDSHAKE_COLOR = 'var(--color-border-strong)';
const ERROR_COLOR = 'var(--color-text-danger)';

export function IsometricScene({
  nodes,
  edges,
  ariaLabel,
  description,
  reducedMotion = false,
  playbackSpeed = 1,
  paused = false,
  replayNonce = 0,
  onNodeClick,
  semanticZoomParentLabel,
  onExitSemanticZoom,
  footerRightHint,
  linearFallbackSteps,
}: IsometricSceneProps) {
  const pathRefs = useRef<Record<string, SVGPathElement | null>>({});
  const [markerProgress, setMarkerProgress] = useState(reducedMotion ? 1 : 0);
  const pausedProgressRef = useRef(0);

  useEffect(() => {
    if (reducedMotion) {
      setMarkerProgress(1);
      return;
    }
    if (paused) {
      return;
    }
    let raf = 0;
    const cycleMs = 1400 / playbackSpeed;
    const initialOffset = pausedProgressRef.current >= 1 ? 0 : pausedProgressRef.current;
    const start = performance.now() - initialOffset * cycleMs;

    const loop = (now: number) => {
      const t = Math.min(1, (now - start) / cycleMs);
      pausedProgressRef.current = t;
      setMarkerProgress(t);
      if (t < 1) {
        raf = requestAnimationFrame(loop);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, edges, playbackSpeed, paused, replayNonce]);

  useEffect(() => {
    pausedProgressRef.current = 0;
    if (!reducedMotion) {
      setMarkerProgress(0);
    }
  }, [edges, replayNonce, reducedMotion]);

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
        const aScreen = isoProject(aWorld.x, aWorld.y, aWorld.z ?? 0);
        const bScreen = isoProject(bWorld.x, bWorld.y, bWorld.z ?? 0);
        const { d, mid } = buildIsoConnectionPath(aWorld, bWorld, edge.elbowWorld);
        return { ...edge, d, mid, aScreen, bScreen };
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

  const clickableNodes = sortedNodes.filter((n) => n.clickable && Boolean(onNodeClick));
  const clickableNames = clickableNodes.map((n) => n.label);
  const derivedHint =
    footerRightHint ??
    (clickableNames.length > 0
      ? `Click ${clickableNames.join(' or ')} to inspect internal cutaway`
      : 'Use step controls or keyboard arrows to step through');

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
            ← Back to {semanticZoomParentLabel}
          </button>
        </div>
      )}

      <svg
        viewBox={viewBox}
        role="img"
        aria-label={ariaLabel}
        style={{ width: '100%', height: 'auto', minHeight: '310px', maxHeight: '470px', display: 'block' }}
      >
        <desc>{description}</desc>
        <defs>
          <marker id="arrow-req" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M 0 1 L 7 4 L 0 7 z" fill={REQUEST_COLOR} />
          </marker>
          <marker id="arrow-res" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M 0 1 L 7 4 L 0 7 z" fill={RESPONSE_COLOR} />
          </marker>
          <marker id="arrow-err" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M 0 1 L 7 4 L 0 7 z" fill={ERROR_COLOR} />
          </marker>
          <marker id="arrow-hs" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M 0 1 L 7 4 L 0 7 z" fill={HANDSHAKE_COLOR} />
          </marker>
        </defs>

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

        {/* (3) Connection paths with directional markers */}
        <g fill="none">
          {computedEdges.map((edge) => {
            const stroke =
              edge.status === 'pending'
                ? 'var(--color-border-subtle)'
                : edge.kind === 'error'
                  ? ERROR_COLOR
                  : edge.kind === 'response'
                    ? RESPONSE_COLOR
                    : edge.kind === 'handshake'
                      ? HANDSHAKE_COLOR
                      : REQUEST_COLOR;
            const markerEnd =
              edge.status === 'pending'
                ? undefined
                : edge.kind === 'error'
                  ? 'url(#arrow-err)'
                  : edge.kind === 'response'
                    ? 'url(#arrow-res)'
                    : edge.kind === 'handshake'
                      ? 'url(#arrow-hs)'
                      : 'url(#arrow-req)';

            return (
              <g key={`edge-group-${edge.id}`}>
                <path
                  ref={(el) => {
                    pathRefs.current[edge.id] = el;
                  }}
                  d={edge.d}
                  stroke={stroke}
                  strokeWidth={edge.status === 'active' ? 2.4 : 1.6}
                  strokeDasharray={edge.status === 'pending' ? '5 4' : undefined}
                  strokeLinecap="round"
                  markerEnd={markerEnd}
                />
                <circle cx={edge.aScreen.x} cy={edge.aScreen.y} r="3" fill="var(--color-background-primary)" stroke={stroke} strokeWidth="1.4" />
                <circle cx={edge.bScreen.x} cy={edge.bScreen.y} r="3" fill="var(--color-background-primary)" stroke={stroke} strokeWidth="1.4" />
              </g>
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
                  ? ERROR_COLOR
                  : edge.kind === 'response'
                    ? RESPONSE_COLOR
                    : edge.kind === 'handshake'
                      ? 'var(--color-surface-processing)'
                      : REQUEST_COLOR;
              const packetLabel =
                edge.kind === 'error'
                  ? 'ERR !'
                  : edge.kind === 'response'
                    ? '← RES'
                    : edge.kind === 'handshake'
                      ? '⇄ HS'
                      : 'REQ →';
              return (
                <g key={`marker-${edge.id}`} transform={`translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`}>
                  <rect
                    x="-20"
                    y="-10"
                    width="40"
                    height="20"
                    rx={edge.kind === 'response' ? '10' : '4'}
                    fill={fill}
                    stroke="var(--color-text-primary)"
                    strokeWidth="1.4"
                  />
                  <text
                    textAnchor="middle"
                    y="3.5"
                    fontSize="8.5"
                    fontWeight="700"
                    fontFamily="var(--font-mono)"
                    fill={edge.kind === 'handshake' ? 'var(--color-text-primary)' : '#FFFFFF'}
                  >
                    {packetLabel}
                  </text>
                </g>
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
                {typeof node.utilizationPct === 'number' && (
                  <g transform={`translate(-34, ${topAnchorY - pos.y - 26})`}>
                    <rect width="52" height="8" rx="4" fill="var(--color-surface-neutral)" stroke="var(--color-text-primary)" strokeWidth="1" />
                    <rect width={Math.max(4, (52 * node.utilizationPct) / 100)} height="8" rx="4" fill="var(--color-status-success)" />
                    <text x="58" y="7" fontSize="10" fontFamily="var(--font-mono)" fill="var(--color-text-primary)">
                      {node.utilizationPct}%
                    </text>
                  </g>
                )}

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

                <IsometricIcon icon={node.icon} surface={node.surface} screenText={node.screenText} />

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
            const edgeObj = computedEdges.find((e) => e.id === cap.id);
            const capBg =
              edgeObj?.kind === 'error'
                ? 'var(--color-surface-warning)'
                : edgeObj?.kind === 'response'
                  ? 'var(--color-surface-success)'
                  : 'var(--color-background-primary)';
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
                  fill={capBg}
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
            <i className="dot" style={{ background: REQUEST_COLOR }} /> Request →
          </span>
          <span>
            <i className="dot" style={{ background: 'var(--color-status-success)' }} /> Response ←
          </span>
          <span>
            <i className="dot dot-hs" /> Handshake / Local
          </span>
          <span>
            <i className="dot" style={{ background: 'var(--color-text-danger)' }} /> Blocked / Error ✕
          </span>
        </div>
        <span className="iso-hint">{derivedHint}</span>
      </div>

      {clickableNodes.length > 0 && onNodeClick && (
        <div
          style={{
            padding: '8px 12px',
            borderTop: '1px solid var(--color-border-subtle)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: 'var(--text-caption)', fontWeight: 700 }}>Inspectable objects:</span>
          {clickableNodes.map((node) => (
            <button
              key={`inspect-btn-${node.id}`}
              type="button"
              className="btn-paper"
              style={{ minHeight: '32px', padding: '4px 10px', fontSize: 'var(--text-caption)' }}
              onClick={() => onNodeClick(node)}
            >
              Inspect {node.label}
            </button>
          ))}
        </div>
      )}

      {linearFallbackSteps && linearFallbackSteps.length > 0 && (
        <details style={{ padding: '8px 12px', borderTop: '1px solid var(--color-border-subtle)', fontSize: 'var(--text-caption)' }}>
          <summary style={{ cursor: 'pointer', fontWeight: 700 }}>Accessible Linear Trace</summary>
          <ol style={{ margin: '6px 0 0 18px', padding: 0 }}>
            {linearFallbackSteps.map((s, idx) => (
              <li key={idx}>
                <strong>{s.label}:</strong> {s.detail}
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
}
