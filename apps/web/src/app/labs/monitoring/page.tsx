'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';

export default function MonitoringLabPage() {
  const [metrics, setMetrics] = useState<string>('Loading metrics...');

  async function load() {
    const res = await apiFetch('/api/v1/monitoring/metrics');
    setMetrics(JSON.stringify(await res.json(), null, 2));
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <div>
      <h1 className="editorial-h1">Monitoring &amp; Golden Signals Lab</h1>
      <p className="subtitle-text">Inspect p50, p95, p99 latency, uptime, and error rates from /api/v1/monitoring/metrics.</p>
      <button type="button" className="btn-paper btn-positive" onClick={load} style={{ marginBottom: 'var(--space-10)' }}>
        Refresh Metrics
      </button>
      <pre className="code-block">{metrics}</pre>
    </div>
  );
}
