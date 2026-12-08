'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  API_DIAGRAM_FAMILIES,
  CURRICULUM_MODULES,
  DIAGRAM_FAMILIES,
  FRONTEND_DIAGRAM_FAMILIES,
  TESTING_SECURITY_DIAGRAM_FAMILIES,
  type DiagramType,
} from '@api-universe/curriculum';
import { VisualizationEngine } from '@/components/isometric/VisualizationEngine';

const FAMILY_GROUPS = [
  { id: 'api', label: 'API & Distributed Systems (17)', items: API_DIAGRAM_FAMILIES },
  { id: 'frontend', label: 'Frontend & Browser (12)', items: FRONTEND_DIAGRAM_FAMILIES },
  { id: 'testing', label: 'Testing & Security (8)', items: TESTING_SECURITY_DIAGRAM_FAMILIES },
] as const;

export default function VisualLabPage() {
  const [selectedFamily, setSelectedFamily] = useState<DiagramType>('network-topology');
  const [query, setQuery] = useState('');

  const matchingModule = useMemo(() => {
    return CURRICULUM_MODULES.find((m) => m.diagramType === selectedFamily) ?? null;
  }, [selectedFamily]);

  const normalizedQuery = query.trim().toLowerCase();

  return (
    <div>
      <h1 className="editorial-h1">Visual Lab — {DIAGRAM_FAMILIES.length} Isometric Scene Families</h1>
      <p className="subtitle-text">
        Browse grouped scene families across API, Frontend, and Testing &amp; Security. Every scene uses{' '}
        <code>DiagramLayoutEngine</code> for collision-free placement, side-rail leader fallback, and anchored packet motion.
      </p>

      <div className="paper-card" style={{ marginBottom: 'var(--space-12)' }}>
        <div className="viz-toolbar" style={{ marginBottom: 'var(--space-10)' }}>
          <input
            type="search"
            aria-label="Search scene families"
            placeholder="Filter 37 families (e.g. auth-flow, hydration, e2e-test)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input-paper"
            style={{ flex: '1 1 260px' }}
          />
          <span className="pill pill-mono">Active: {selectedFamily}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-10)' }} role="tablist" aria-label="Diagram Families">
          {FAMILY_GROUPS.map((group) => {
            const visible = group.items.filter((f) => !normalizedQuery || f.toLowerCase().includes(normalizedQuery));
            if (visible.length === 0) return null;
            return (
              <div key={group.id}>
                <div style={{ fontSize: 'var(--text-caption)', fontWeight: 700, marginBottom: '6px', color: 'var(--color-text-secondary)' }}>
                  {group.label}
                </div>
                <div className="pill-row">
                  {visible.map((family) => (
                    <button
                      key={family}
                      type="button"
                      role="tab"
                      aria-selected={selectedFamily === family}
                      className={`btn-paper ${selectedFamily === family ? 'btn-positive' : ''}`}
                      style={{ minHeight: '36px', padding: '5px 10px', fontSize: 'var(--text-caption)' }}
                      onClick={() => setSelectedFamily(family)}
                    >
                      {family}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {matchingModule ? (
        <>
          <div className="callout-box callout-supporting" style={{ marginBottom: 'var(--space-12)' }}>
            <strong>Linked Lesson:</strong>{' '}
            <Link href={`/${matchingModule.path}/${matchingModule.slug}`} style={{ textDecoration: 'underline' }}>
              {matchingModule.title}
            </Link>{' '}
            — {matchingModule.visualExperiment}
          </div>
          <VisualizationEngine module={{ ...matchingModule, diagramType: selectedFamily }} />
        </>
      ) : (
        <div className="callout-box callout-warning">
          <strong>Unmapped Scene Family:</strong> No curriculum module is currently mapped to <code>{selectedFamily}</code>.
        </div>
      )}
    </div>
  );
}
