import type { IsoActorIcon } from '@api-universe/curriculum';

export const COS30 = Math.cos(Math.PI / 6); // ~0.866025
export const SIN30 = Math.sin(Math.PI / 6); // 0.5
export const UNIT_SCALE = 56;

export interface WorldPoint {
  x: number;
  y: number;
  z?: number;
}

export interface ScreenPoint {
  x: number;
  y: number;
}

export function isoProject(wx: number, wy: number, wz = 0): ScreenPoint {
  return {
    x: (wx - wy) * COS30 * UNIT_SCALE,
    y: ((wx + wy) * SIN30 - wz) * UNIT_SCALE,
  };
}

export function isoGroundDiamond(wx: number, wy: number, halfSpan = 1.08): string {
  const top = isoProject(wx - halfSpan, wy - halfSpan, 0);
  const right = isoProject(wx + halfSpan, wy - halfSpan, 0);
  const bottom = isoProject(wx + halfSpan, wy + halfSpan, 0);
  const left = isoProject(wx - halfSpan, wy + halfSpan, 0);
  return `${top.x.toFixed(1)},${top.y.toFixed(1)} ${right.x.toFixed(1)},${right.y.toFixed(1)} ${bottom.x.toFixed(1)},${bottom.y.toFixed(1)} ${left.x.toFixed(1)},${left.y.toFixed(1)}`;
}

export type PortKind = 'frontRight' | 'topRight' | 'bottomLeft';

export function getNodePortWorld(
  icon: IsoActorIcon,
  wx: number,
  wy: number,
  port: PortKind = 'frontRight',
): { x: number; y: number; z: number } {
  if (icon === 'laptop') {
    return port === 'topRight'
      ? { x: wx + 0.45, y: wy - 0.42, z: 0.14 }
      : { x: wx + 0.68, y: wy + 0.22, z: 0.12 };
  }
  if (icon === 'dns' || icon === 'router') {
    return port === 'bottomLeft'
      ? { x: wx - 0.52, y: wy + 0.35, z: 0.14 }
      : { x: wx + 0.52, y: wy - 0.3, z: 0.14 };
  }
  if (icon === 'server' || icon === 'gateway' || icon === 'auth' || icon === 'middleware') {
    return port === 'topRight'
      ? { x: wx + 0.55, y: wy - 0.25, z: 0.18 }
      : { x: wx - 0.55, y: wy + 0.25, z: 0.16 };
  }
  if (icon === 'database' || icon === 'cache' || icon === 'queue') {
    return port === 'topRight'
      ? { x: wx + 0.52, y: wy - 0.25, z: 0.16 }
      : { x: wx - 0.52, y: wy + 0.25, z: 0.16 };
  }
  return { x: wx + 0.68, y: wy - 0.1, z: 0.14 };
}

export function buildIsoConnectionPath(
  aWorld: { x: number; y: number; z?: number },
  bWorld: { x: number; y: number; z?: number },
  elbowWorld?: { x: number; y: number; z?: number },
): { d: string; mid: ScreenPoint } {
  const a = isoProject(aWorld.x, aWorld.y, aWorld.z ?? 0.12);
  const b = isoProject(bWorld.x, bWorld.y, bWorld.z ?? 0.12);
  const elbow = elbowWorld
    ? isoProject(elbowWorld.x, elbowWorld.y, elbowWorld.z ?? 0.06)
    : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 24 };

  const dx1 = elbow.x - a.x;
  const dy1 = elbow.y - a.y;
  const len1 = Math.hypot(dx1, dy1) || 1;
  const dx2 = b.x - elbow.x;
  const dy2 = b.y - elbow.y;
  const len2 = Math.hypot(dx2, dy2) || 1;

  const r = Math.min(26, len1 * 0.35, len2 * 0.35);
  const p1x = elbow.x - (dx1 / len1) * r;
  const p1y = elbow.y - (dy1 / len1) * r;
  const p2x = elbow.x + (dx2 / len2) * r;
  const p2y = elbow.y + (dy2 / len2) * r;

  return {
    d: `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${p1x.toFixed(1)} ${p1y.toFixed(1)} Q ${elbow.x.toFixed(1)} ${elbow.y.toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
    mid: {
      x: 0.25 * p1x + 0.5 * elbow.x + 0.25 * p2x,
      y: 0.25 * p1y + 0.5 * elbow.y + 0.25 * p2y,
    },
  };
}
