import test from 'node:test';
import assert from 'node:assert/strict';

const COS30 = Math.cos(Math.PI / 6);
const SIN30 = Math.sin(Math.PI / 6);
const UNIT_SCALE = 56;

function isoProject(wx, wy, wz = 0) {
  return {
    x: (wx - wy) * COS30 * UNIT_SCALE,
    y: ((wx + wy) * SIN30 - wz) * UNIT_SCALE,
  };
}

function computeNodeScreenBounds(node) {
  const center = isoProject(node.wx, node.wy, node.wz ?? 0);
  const maxLen = Math.max(node.label.length, node.sublabel?.length ?? 0);
  const labelWidth = Math.max(124, maxLen * 7.6 + 28);
  const halfW = Math.max(105, labelWidth / 2);
  const topOffset = node.topPill || typeof node.utilizationPct === 'number' ? 112 : 86;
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

function boxesOverlap(a, b, clearance = 28) {
  return !(
    a.right + clearance <= b.left ||
    b.right + clearance <= a.left ||
    a.bottom + clearance <= b.top ||
    b.bottom + clearance <= a.top
  );
}

function resolveExistingCollisions(nodes, minClearance = 30) {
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

test('1. resolveExistingCollisions separates overlapping nodes to >= 28px clearance', () => {
  const overlapping = [
    { id: 'you', label: 'you', sublabel: 'https://shop.example', wx: 0, wy: 0, utilizationPct: 18 },
    { id: 'dns', label: 'DNS Resolver', sublabel: 'Cached · 5 min', wx: 0.2, wy: 0.1 },
    { id: 'web', label: 'Web Server', sublabel: ':443 API', wx: 0.4, wy: 0.2, utilizationPct: 38 },
  ];
  const resolved = resolveExistingCollisions(overlapping, 30);
  for (let i = 0; i < resolved.length; i++) {
    for (let j = i + 1; j < resolved.length; j++) {
      const a = computeNodeScreenBounds(resolved[i]);
      const b = computeNodeScreenBounds(resolved[j]);
      assert.equal(boxesOverlap(a, b, 28), false, `Nodes ${resolved[i].id} and ${resolved[j].id} still overlap`);
    }
  }
});

test('2. 2-endpoint HTTP mode preserves distinct bounds without clipping', () => {
  const pair = [
    { id: 'http-client', label: 'Client', sublabel: 'Browser Laptop', wx: -2.15, wy: 0.55, topPill: 'GET /api/health' },
    { id: 'http-server', label: 'API Server', sublabel: '/api/health', wx: 1.95, wy: -0.55 },
  ];
  const a = computeNodeScreenBounds(pair[0]);
  const b = computeNodeScreenBounds(pair[1]);
  assert.equal(boxesOverlap(a, b, 28), false);
});

test('3. Workshop Step 1 nodes and caption do not overlap API Service nameplate', () => {
  const wsNodes = [
    { id: 'ws-browser', label: 'Browser', sublabel: 'HTML + CSSOM', wx: -2.3, wy: 0.7 },
    { id: 'ws-api', label: 'API Service', sublabel: 'Idle', wx: 0.5, wy: -1.1 },
    { id: 'ws-db', label: 'Database', sublabel: 'seats_left: 1', wx: 2.3, wy: 0.7 },
  ];
  const resolved = resolveExistingCollisions(wsNodes, 30);
  for (let i = 0; i < resolved.length; i++) {
    for (let j = i + 1; j < resolved.length; j++) {
      assert.equal(boxesOverlap(computeNodeScreenBounds(resolved[i]), computeNodeScreenBounds(resolved[j]), 28), false);
    }
  }
});

test('4. Dense 4-node network-topology (Phone Router / Transport / Receiver) resolves with >= 28px clearance', () => {
  const dense = [
    { id: 'client', label: 'Client', sublabel: 'Browser', wx: 0, wy: 0 },
    { id: 'router', label: 'Phone Router', sublabel: 'Forwarding', wx: 0.1, wy: 0.1 },
    { id: 'transport', label: 'Transport (TCP/QUIC)', sublabel: 'Handshake', wx: 0.2, wy: 0.2 },
    { id: 'receiver', label: 'Receiver', sublabel: ':443 Ingress', wx: 0.3, wy: 0.3 },
  ];
  const resolved = resolveExistingCollisions(dense, 30);
  for (let i = 0; i < resolved.length; i++) {
    for (let j = i + 1; j < resolved.length; j++) {
      assert.equal(boxesOverlap(computeNodeScreenBounds(resolved[i]), computeNodeScreenBounds(resolved[j]), 28), false);
    }
  }
});
