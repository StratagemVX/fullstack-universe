import type { DiagramStep, IsoActorIcon } from '@api-universe/curriculum';
import { isoProject } from './projection';

export interface IsoSceneNode {
  id: string;
  label: string;
  sublabel?: string;
  icon: IsoActorIcon;
  wx: number;
  wy: number;
  wz?: number;
  surface?: DiagramStep['stateSurface'];
  topPill?: string;
  utilizationPct?: number;
  active?: boolean;
  clickable?: boolean;
}

export interface ScreenBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
  cx: number;
  cy: number;
}

export interface PlacedEdgeCaption {
  id: string;
  text: string;
  midX: number;
  midY: number;
  box: ScreenBox;
  needsLeader: boolean;
}

export function computeNodeScreenBounds(node: IsoSceneNode): ScreenBox {
  const center = isoProject(node.wx, node.wy, node.wz ?? 0);
  const maxLen = Math.max(node.label.length, node.sublabel?.length ?? 0);
  const labelWidth = Math.max(124, maxLen * 7.6 + 28);
  const halfW = Math.max(105, labelWidth / 2);

  // Active selection diamond (1.08 world units = ±105px X, -84/+62px Y) + topPill/utilizationPct (topAnchorY - 26)
  const topOffset = (node.topPill || typeof node.utilizationPct === 'number') ? 112 : 86;
  const bottomOffset = node.sublabel ? 84 : 68;

  return {
    left: center.x - halfW,
    right: center.x + halfW,
    top: center.y - topOffset,
    bottom: center.y + bottomOffset,
    cx: center.x,
    cy: center.y,
  };
}

export function boxesOverlap(a: ScreenBox, b: ScreenBox, clearance = 28): boolean {
  return !(
    a.right + clearance <= b.left ||
    b.right + clearance <= a.left ||
    a.bottom + clearance <= b.top ||
    b.bottom + clearance <= a.top
  );
}

export function resolveExistingCollisions(nodes: IsoSceneNode[], minClearance = 30): IsoSceneNode[] {
  const cloned = nodes.map((n) => ({ ...n }));
  for (let iter = 0; iter < 60; iter++) {
    let moved = false;
    for (let i = 0; i < cloned.length; i++) {
      for (let j = i + 1; j < cloned.length; j++) {
        const a = cloned[i];
        const b = cloned[j];
        const boxA = computeNodeScreenBounds(a);
        const boxB = computeNodeScreenBounds(b);
        if (!boxesOverlap(boxA, boxB, minClearance)) continue;

        moved = true;
        const dx = boxB.cx - boxA.cx;
        const dy = boxB.cy - boxA.cy;
        // Push apart along isometric U (wx - wy) and V (wx + wy)
        const pushU = dx >= 0 ? 0.28 : -0.28;
        const pushV = dy >= 0 ? 0.22 : -0.22;
        a.wx -= (pushU + pushV) * 0.5;
        a.wy -= (-pushU + pushV) * 0.5;
        b.wx += (pushU + pushV) * 0.5;
        b.wy += (-pushU + pushV) * 0.5;
      }
    }
    if (!moved) break;
  }
  return cloned;
}

export function resolveStaggeredLayout(nodes: IsoSceneNode[], minClearance = 32): IsoSceneNode[] {
  const count = nodes.length;
  if (count <= 1) return nodes.map((n) => ({ ...n }));

  const placed = nodes.map((node, idx) => {
    // Staggered horizontal-zigzag along U = wx - wy and alternating V = wx + wy = ±2.7
    const u = (idx - (count - 1) / 2) * 2.55;
    const v = idx % 2 === 0 ? -1.35 : 1.35;
    return {
      ...node,
      wx: (u + v) / 2,
      wy: (v - u) / 2,
    };
  });

  return resolveExistingCollisions(placed, minClearance);
}

export function resolveEdgeCaptionPositions(
  edges: Array<{ id: string; text: string; midX: number; midY: number }>,
  nodes: IsoSceneNode[],
): PlacedEdgeCaption[] {
  const nodeBoxes = nodes.map(computeNodeScreenBounds);
  const placed: PlacedEdgeCaption[] = [];

  const candidateOffsets: Array<[number, number]> = [
    [0, -24],
    [0, 26],
    [-70, -28],
    [70, -28],
    [-70, 30],
    [70, 30],
    [0, -54],
    [0, 56],
    [-125, 0],
    [125, 0],
    [-110, -48],
    [110, -48],
    [-110, 52],
    [110, 52],
  ];

  for (const edge of edges) {
    const width = Math.max(96, edge.text.length * 7.2 + 24);
    const height = 26;
    let bestBox: ScreenBox | null = null;

    for (const [ox, oy] of candidateOffsets) {
      const cx = edge.midX + ox;
      const cy = edge.midY + oy;
      const candidate: ScreenBox = {
        left: cx - width / 2,
        right: cx + width / 2,
        top: cy - height / 2,
        bottom: cy + height / 2,
        cx,
        cy,
      };
      const hitsNode = nodeBoxes.some((nb) => boxesOverlap(candidate, nb, 16));
      const hitsCaption = placed.some((pc) => boxesOverlap(candidate, pc.box, 12));
      if (!hitsNode && !hitsCaption) {
        bestBox = candidate;
        break;
      }
    }

    if (!bestBox) {
      const cy = edge.midY + 64 + placed.length * 30;
      bestBox = {
        left: edge.midX - width / 2,
        right: edge.midX + width / 2,
        top: cy - height / 2,
        bottom: cy + height / 2,
        cx: edge.midX,
        cy,
      };
    }

    const dist = Math.hypot(bestBox.cx - edge.midX, bestBox.cy - edge.midY);
    placed.push({
      id: edge.id,
      text: edge.text,
      midX: edge.midX,
      midY: edge.midY,
      box: bestBox,
      needsLeader: dist > 20,
    });
  }

  return placed;
}

export function computeBoundsViewBox(
  nodes: IsoSceneNode[],
  captions: PlacedEdgeCaption[] = [],
  extraPoints: Array<{ x: number; y: number }> = [],
  padding = 30,
): string {
  const boxes = [...nodes.map(computeNodeScreenBounds), ...captions.map((c) => c.box)];
  if (boxes.length === 0) return '-260 -160 520 320';

  let minX = Math.min(...boxes.map((b) => b.left));
  let maxX = Math.max(...boxes.map((b) => b.right));
  let minY = Math.min(...boxes.map((b) => b.top));
  let maxY = Math.max(...boxes.map((b) => b.bottom));

  for (const pt of extraPoints) {
    minX = Math.min(minX, pt.x);
    maxX = Math.max(maxX, pt.x);
    minY = Math.min(minY, pt.y);
    maxY = Math.max(maxY, pt.y);
  }

  const x = minX - padding;
  const y = minY - padding;
  const w = Math.max(320, maxX - minX + padding * 2);
  const h = Math.max(200, maxY - minY + padding * 2);
  return `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
}
