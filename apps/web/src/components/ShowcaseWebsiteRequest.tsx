'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { resolveExistingCollisions, type IsoSceneNode } from './isometric/DiagramLayoutEngine';
import { IsometricScene, type IsoSceneEdge } from './isometric/IsometricScene';
import { useLearner } from './LearnerProvider';

interface ShowcaseStep {
  stepNumber: number;
  shortLabel: string;
  phase: 'MECHANISM' | 'NETWORK' | 'SCALING';
  title: string;
  description: string;
  keyIdea: string;
  whatChanged: string[];
  timings: { dns: string; connect: string; server: string; download: string; total: string };
  nodes: IsoSceneNode[];
  edges: IsoSceneEdge[];
}

const LESSON_1_STEPS: ShowcaseStep[] = [
  {
    stepNumber: 1,
    shortLabel: 'Hit Enter',
    phase: 'MECHANISM',
    title: 'User Presses Enter',
    description: 'Browser parses https://shop.example and prepares a network request.',
    keyIdea: 'Every millisecond starts with URL parsing and cache checks before packets leave your laptop.',
    whatChanged: ['+ URL parsed: shop.example:443'],
    timings: { dns: '—', connect: '—', server: '—', download: '—', total: '0 ms' },
    nodes: [
      { id: 'you', label: 'you', sublabel: 'https://shop.example', icon: 'laptop', wx: -1.8, wy: 0.3, surface: 'positive', active: true },
      { id: 'dns', label: 'DNS Resolver', sublabel: 'Uncontacted', icon: 'dns', wx: 0.5, wy: -1.2, surface: 'neutral' },
    ],
    edges: [{ id: 'e1', from: 'you', to: 'dns', caption: 'Pending DNS', status: 'pending', kind: 'request' }],
  },
  {
    stepNumber: 2,
    shortLabel: 'Find address',
    phase: 'NETWORK',
    title: 'DNS Lookup Resolves IP',
    description: 'Recursive DNS resolver translates shop.example into 203.0.113.7 and caches it for 5 minutes.',
    keyIdea: 'DNS caching eliminates repeated lookups for subsequent API calls.',
    whatChanged: ['+ DNS Lookup: 20 ms', '+ Cached 5 min'],
    timings: { dns: '20 ms', connect: '—', server: '—', download: '—', total: '20 ms' },
    nodes: [
      { id: 'you', label: 'you', sublabel: 'https://shop.example', icon: 'laptop', wx: -1.8, wy: 0.3, surface: 'positive' },
      { id: 'dns', label: 'DNS Resolver', sublabel: 'Cached · 5 min', icon: 'dns', wx: 0.5, wy: -1.2, surface: 'supporting', active: true },
    ],
    edges: [{ id: 'e2', from: 'you', to: 'dns', caption: '20 ms DNS', status: 'active', kind: 'request' }],
  },
  {
    stepNumber: 3,
    shortLabel: 'Connect',
    phase: 'MECHANISM',
    title: 'Establish TCP + TLS Connection',
    description: 'The DNS link dims into its 5-minute cached state. Two 30 ms round trips establish TCP and TLS 1.3.',
    keyIdea: 'Connection reuse (Keep-Alive / pooling) eliminates repeated TCP + TLS handshakes.',
    whatChanged: ['+ Web Server (:443) revealed', '+ Connect: 60 ms'],
    timings: { dns: '20 ms', connect: '60 ms', server: '—', download: '—', total: '80 ms' },
    nodes: [
      { id: 'you', label: 'you', sublabel: 'https://shop.example', icon: 'laptop', wx: -1.8, wy: 0.3, surface: 'positive' },
      { id: 'dns', label: 'DNS Resolver', sublabel: 'Cached · 5 min', icon: 'dns', wx: 0.6, wy: -1.3, surface: 'neutral' },
      { id: 'web', label: 'Web Server', sublabel: ':443 API', icon: 'server', wx: 1.5, wy: 0.9, surface: 'processing', active: true, utilizationPct: 18, clickable: true },
    ],
    edges: [
      { id: 'e3a', from: 'you', to: 'dns', status: 'completed', kind: 'request' },
      { id: 'e3b', from: 'you', to: 'web', caption: 'TCP + TLS (2 x 30 ms)', status: 'active', kind: 'handshake' },
    ],
  },
  {
    stepNumber: 4,
    shortLabel: 'Request',
    phase: 'NETWORK',
    title: 'Send HTTP GET Request',
    description: 'Browser sends GET /products over the encrypted TLS channel.',
    keyIdea: 'HTTP/2 multiplexes multiple requests over a single TCP/TLS connection.',
    whatChanged: ['+ GET /products dispatched'],
    timings: { dns: '20 ms', connect: '60 ms', server: '15 ms', download: '—', total: '95 ms' },
    nodes: [
      { id: 'you', label: 'you', sublabel: 'https://shop.example', icon: 'laptop', wx: -1.8, wy: 0.3, surface: 'positive' },
      { id: 'dns', label: 'DNS Resolver', sublabel: 'Cached · 5 min', icon: 'dns', wx: 0.6, wy: -1.3, surface: 'neutral' },
      { id: 'web', label: 'Web Server', sublabel: ':443 API', icon: 'server', wx: 1.5, wy: 0.9, surface: 'processing', active: true, utilizationPct: 24, clickable: true },
    ],
    edges: [{ id: 'e4', from: 'you', to: 'web', caption: 'GET /products', status: 'active', kind: 'request' }],
  },
  {
    stepNumber: 5,
    shortLabel: 'Fetch data',
    phase: 'MECHANISM',
    title: 'Web Server Queries Database',
    description: 'API Server executes an indexed SQLite query (15 ms) and formats the response.',
    keyIdea: 'Indexed queries keep backend processing predictable under load.',
    whatChanged: ['+ Database queried (15 ms)', '+ 24 rows returned'],
    timings: { dns: '20 ms', connect: '60 ms', server: '55 ms', download: '—', total: '135 ms' },
    nodes: [
      { id: 'you', label: 'you', sublabel: 'https://shop.example', icon: 'laptop', wx: -1.9, wy: 0.3, surface: 'positive' },
      { id: 'dns', label: 'DNS Resolver', sublabel: 'Cached · 5 min', icon: 'dns', wx: 0.3, wy: -1.4, surface: 'neutral' },
      { id: 'web', label: 'Web Server', sublabel: ':443 API', icon: 'server', wx: 0.4, wy: 0.5, surface: 'processing', utilizationPct: 24, clickable: true },
      { id: 'db', label: 'Database', sublabel: 'SQLite', icon: 'database', wx: 2.3, wy: -0.2, surface: 'database', active: true, clickable: true },
    ],
    edges: [
      { id: 'e5a', from: 'you', to: 'web', status: 'completed', kind: 'request' },
      { id: 'e5b', from: 'web', to: 'db', caption: '15 ms query', status: 'active', kind: 'request' },
    ],
  },
  {
    stepNumber: 6,
    shortLabel: 'Response',
    phase: 'NETWORK',
    title: 'Baseline Complete: 155 ms',
    description: 'Server returns 120 KB HTML/JSON in 20 ms. Baseline total: 20 + 60 + 55 + 20 = 155 ms.',
    keyIdea: '155 ms feels instantaneous to humans (<200 ms threshold).',
    whatChanged: ['+ Download: 20 ms', '+ Total: 155 ms baseline'],
    timings: { dns: '20 ms', connect: '60 ms', server: '55 ms', download: '20 ms', total: '155 ms' },
    nodes: [
      { id: 'you', label: 'you', sublabel: 'Page ready · 155 ms', icon: 'laptop', wx: -1.9, wy: 0.3, surface: 'success', active: true },
      { id: 'dns', label: 'DNS Resolver', sublabel: 'Cached · 5 min', icon: 'dns', wx: 0.3, wy: -1.4, surface: 'neutral' },
      { id: 'web', label: 'Web Server', sublabel: ':443 API', icon: 'server', wx: 0.4, wy: 0.5, surface: 'positive', utilizationPct: 24, clickable: true },
      { id: 'db', label: 'Database', sublabel: '24 rows returned', icon: 'database', wx: 2.3, wy: -0.2, surface: 'database', clickable: true },
    ],
    edges: [{ id: 'e6', from: 'web', to: 'you', caption: 'HTML · 120 KB (20 ms)', status: 'active', kind: 'response' }],
  },
  {
    stepNumber: 7,
    shortLabel: 'More files',
    phase: 'NETWORK',
    title: 'Extra Assets Push Total to 275 ms',
    description: 'Fetching unbundled scripts and fonts adds +120 ms of waterfall round trips.',
    keyIdea: 'Bundle critical assets and preload fonts to keep waterfalls flat.',
    whatChanged: ['+ Download: 140 ms', '+ Total: 275 ms'],
    timings: { dns: '20 ms', connect: '60 ms', server: '55 ms', download: '140 ms', total: '275 ms' },
    nodes: [
      { id: 'you', label: 'you', sublabel: 'Assets loading', icon: 'laptop', wx: -1.9, wy: 0.3, surface: 'processing', active: true },
      { id: 'web', label: 'Web Server', sublabel: ':443 API', icon: 'server', wx: 0.6, wy: 0.4, surface: 'processing', clickable: true },
    ],
    edges: [{ id: 'e7', from: 'web', to: 'you', caption: '+120 ms assets (275 ms)', status: 'active', kind: 'response' }],
  },
  {
    stepNumber: 8,
    shortLabel: 'Slow query',
    phase: 'MECHANISM',
    title: 'Missing Index Causes 540 ms Slow Query',
    description: 'An unindexed full-table scan spikes DB time from 15 ms to 400 ms, pushing Total to 540 ms.',
    keyIdea: 'A single missing B-Tree index dominates end-to-end API latency.',
    whatChanged: ['+ Req + Server: 440 ms', '+ Total: 540 ms'],
    timings: { dns: '20 ms', connect: '60 ms', server: '440 ms', download: '20 ms', total: '540 ms' },
    nodes: [
      { id: 'you', label: 'you', sublabel: 'Waiting...', icon: 'laptop', wx: -1.9, wy: 0.3, surface: 'neutral' },
      { id: 'web', label: 'Web Server', sublabel: ':443 API', icon: 'server', wx: 0.4, wy: 0.5, surface: 'warning', utilizationPct: 76, clickable: true },
      { id: 'db', label: 'Database', sublabel: '400 ms table scan', icon: 'database', wx: 2.3, wy: -0.2, surface: 'warning', active: true, clickable: true },
    ],
    edges: [{ id: 'e8', from: 'web', to: 'db', caption: '400 ms slow query', status: 'active', kind: 'error' }],
  },
  {
    stepNumber: 9,
    shortLabel: 'Far away',
    phase: 'NETWORK',
    title: 'Far Away: Sydney to Virginia (~200 ms RTT, 705 ms)',
    description: 'With the fast query restored, moving the user to Sydney widens the distance to Virginia. Every round trip now costs ~200 ms, pushing Connect to 400 ms and Total to 705 ms.',
    keyIdea: 'Speed of light in fiber limits distant round trips—CDNs and edge regions shorten the physical path.',
    whatChanged: ['+ User moved to Sydney (200 ms RTT)', '+ Total jumps to 705 ms'],
    timings: { dns: '20 ms', connect: '400 ms', server: '225 ms', download: '60 ms', total: '705 ms' },
    nodes: [
      { id: 'you', label: 'you (Sydney)', sublabel: 'https://shop.example', icon: 'laptop', wx: -1.9, wy: 0.3, surface: 'warning', active: true },
      { id: 'dns', label: 'DNS Resolver', sublabel: 'Cached · 5 min', icon: 'dns', wx: 0.3, wy: -1.4, surface: 'neutral' },
      { id: 'web', label: 'Web Server', sublabel: 'Virginia :443', icon: 'server', wx: 0.4, wy: 0.5, surface: 'processing', utilizationPct: 38, clickable: true },
      { id: 'db', label: 'Database', sublabel: '15 ms query', icon: 'database', wx: 2.3, wy: -0.2, surface: 'database', clickable: true },
    ],
    edges: [
      { id: 'e9a', from: 'you', to: 'web', caption: '~200 ms per round trip', status: 'active', kind: 'error' },
      { id: 'e9b', from: 'web', to: 'db', caption: '15 ms query', status: 'completed', kind: 'request' },
    ],
  },
  {
    stepNumber: 10,
    shortLabel: 'Recap',
    phase: 'MECHANISM',
    title: 'Latency Budget Recap',
    description: 'DNS (20ms) + Connect (60ms) + Server/DB (55ms) + Download (20ms) = 155ms baseline.',
    keyIdea: 'Optimize each hop: cache DNS, pool TLS, index SQL, and deploy near users.',
    whatChanged: ['+ Ready for Lesson 2: Latency vs. Throughput'],
    timings: { dns: '20 ms', connect: '60 ms', server: '55 ms', download: '20 ms', total: '155 ms' },
    nodes: [
      { id: 'you', label: 'you', sublabel: '155 ms baseline', icon: 'laptop', wx: -1.8, wy: 0.3, surface: 'success', active: true },
      { id: 'web', label: 'Web Server', sublabel: ':443 API', icon: 'server', wx: 0.5, wy: 0.3, surface: 'positive', clickable: true },
      { id: 'db', label: 'Database', sublabel: 'Indexed SQL', icon: 'database', wx: 2.2, wy: -0.2, surface: 'database', clickable: true },
    ],
    edges: [{ id: 'e10', from: 'web', to: 'you', caption: '155 ms total', status: 'active', kind: 'response' }],
  },
];

const LESSON_2_STEPS: ShowcaseStep[] = Array.from({ length: 10 }, (_, idx) => ({
  stepNumber: idx + 1,
  shortLabel: idx < 4 ? 'Queueing' : idx < 8 ? 'Scale Out' : 'Balanced',
  phase: 'SCALING',
  title:
    idx < 4
      ? `Single App Server Saturation (${25 + idx * 20}% Load)`
      : idx < 8
        ? 'Horizontal Scaling: Add App Server #2 (app2)'
        : 'Load Balanced Across App #1 & App #2',
  description:
    idx < 4
      ? 'Concurrent requests queue behind a single server instance, driving p99 latency upward.'
      : 'Adding a second stateless replica (unique id: app2) behind a load balancer cuts queue depth in half.',
  keyIdea: 'Horizontal scaling adds capacity without single-server contention.',
  whatChanged: [idx < 4 ? '+ Queue depth rising' : '+ App Server #2 (app2) active'],
  timings: {
    dns: '20 ms',
    connect: '60 ms',
    server: idx < 4 ? `${55 + idx * 45} ms` : '45 ms',
    download: '20 ms',
    total: idx < 4 ? `${155 + idx * 45} ms` : '145 ms',
  },
  nodes:
    idx < 4
      ? [
          { id: 'you', label: 'Traffic Burst', sublabel: `${(idx + 1) * 50} RPS`, icon: 'laptop', wx: -1.8, wy: 0.3, surface: 'processing', active: true },
          { id: 'app', label: 'App Server #1', sublabel: 'Single Replica', icon: 'server', wx: 0.8, wy: 0.0, surface: 'warning', utilizationPct: 30 + idx * 20 },
        ]
      : [
          { id: 'you', label: 'Load Balancer', sublabel: 'L7 Round-Robin', icon: 'gateway', wx: -1.9, wy: 0.2, surface: 'processing', active: true },
          { id: 'app', label: 'App Server #1', sublabel: 'Replica 1', icon: 'server', wx: 0.5, wy: -1.1, surface: 'positive', utilizationPct: 42 },
          { id: 'app2', label: 'App Server #2', sublabel: 'Replica 2', icon: 'server', wx: 1.4, wy: 1.0, surface: 'positive', utilizationPct: 40 },
        ],
  edges:
    idx < 4
      ? [{ id: 'l2-e1', from: 'you', to: 'app', caption: 'Queueing delay', status: 'active', kind: 'request' }]
      : [
          { id: 'l2-e1', from: 'you', to: 'app', caption: '50% traffic', status: 'active', kind: 'request' },
          { id: 'l2-e2', from: 'you', to: 'app2', caption: '50% traffic', status: 'active', kind: 'request' },
        ],
}));

export function ShowcaseWebsiteRequest() {
  const { state } = useLearner();
  const [lesson, setLesson] = useState<1 | 2>(1);
  const [stepIdx, setStepIdx] = useState(0);

  const steps = lesson === 1 ? LESSON_1_STEPS : LESSON_2_STEPS;
  const currentStep = steps[stepIdx] ?? steps[0];

  const collisionFreeNodes = useMemo(
    () => resolveExistingCollisions(currentStep.nodes, 30),
    [currentStep.nodes],
  );

  return (
    <div className="showcase-layout">
      <aside className="showcase-sidebar">
        <div className="sidebar-section-label">01 · FOUNDATIONS</div>
        <button
          type="button"
          className={`lesson-switch-btn ${lesson === 1 ? 'is-active' : ''}`}
          onClick={() => {
            setLesson(1);
            setStepIdx(0);
          }}
        >
          1. How an API Request Travels
        </button>
        <button
          type="button"
          className={`lesson-switch-btn ${lesson === 2 ? 'is-active' : ''}`}
          onClick={() => {
            setLesson(2);
            setStepIdx(0);
          }}
        >
          2. Latency &amp; Throughput
        </button>

        <div className="sidebar-links">
          <Link href="/roadmap" className="sidebar-link-item">
            12-Level Roadmap →
          </Link>
          <Link href="/modules" className="sidebar-link-item">
            All 120 Modules →
          </Link>
          <Link href="/2.5d-world" className="sidebar-link-item">
            7-Layer 2.5D Explorer →
          </Link>
          <Link href="/playground" className="sidebar-link-item">
            API Playground →
          </Link>
        </div>
      </aside>

      <main className="showcase-main">
        <div className="showcase-header">
          <div className="pill-row">
            <span className="pill">Beginner</span>
            <span className="pill">10 steps</span>
          </div>
          <h1 className="editorial-h1">
            {lesson === 1 ? 'How an API Request Travels' : 'Latency, Queueing & Horizontal Scaling'}
          </h1>
          <p className="subtitle-text">
            Trace every millisecond from pressing Enter to DNS, TCP/TLS, server, DB, and back.
          </p>
        </div>

        <div className="timing-bar" data-testid="timing-bar">
          <div className="timing-cell">
            <span>DNS Lookup</span>
            <strong>{currentStep.timings.dns}</strong>
          </div>
          <div className="timing-cell">
            <span>Connect</span>
            <strong>{currentStep.timings.connect}</strong>
          </div>
          <div className="timing-cell">
            <span>Req + Server</span>
            <strong>{currentStep.timings.server}</strong>
          </div>
          <div className="timing-cell">
            <span>Download</span>
            <strong>{currentStep.timings.download}</strong>
          </div>
          <div className="timing-cell timing-total">
            <span>Total</span>
            <strong>{currentStep.timings.total}</strong>
          </div>
          <button type="button" className="btn-paper" onClick={() => setStepIdx(0)}>
            Replay
          </button>
        </div>

        <IsometricScene
          nodes={collisionFreeNodes}
          edges={currentStep.edges}
          ariaLabel={currentStep.title}
          description={currentStep.description}
          reducedMotion={state.reducedMotion}
        />

        <div className="stepper-track" role="tablist" aria-label="Lesson steps">
          {steps.map((s, idx) => (
            <button
              key={s.stepNumber}
              type="button"
              role="tab"
              aria-selected={idx === stepIdx}
              className={`step-dot-btn ${idx === stepIdx ? 'is-current' : idx < stepIdx ? 'is-done' : ''}`}
              onClick={() => setStepIdx(idx)}
            >
              <span className="step-num">{s.stepNumber}</span>
              <span className="step-lbl">{s.shortLabel}</span>
            </button>
          ))}
        </div>
      </main>

      <aside className="showcase-inspector">
        <div className="inspector-header">
          <span className="pill pill-mono">STEP {currentStep.stepNumber} / 10</span>
          <span className="pill pill-mono">{currentStep.phase}</span>
        </div>
        <h2 className="inspector-title">{currentStep.title}</h2>
        <p className="inspector-detail">{currentStep.description}</p>
        <div className="callout-box callout-supporting">
          <strong>KEY IDEA:</strong> {currentStep.keyIdea}
        </div>
        <div className="callout-box callout-neutral">
          <strong>WHAT CHANGED:</strong>
          <ul className="state-change-list">
            {currentStep.whatChanged.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </div>
        <div className="step-nav-buttons">
          <button
            type="button"
            className="btn-paper"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
          >
            |&lt; Back
          </button>
          <button
            type="button"
            className="btn-paper btn-positive"
            disabled={stepIdx >= steps.length - 1}
            onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
          >
            Next &gt;|
          </button>
        </div>
      </aside>
    </div>
  );
}
