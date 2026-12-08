'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';

export default function DatabaseExplorerPage() {
  const [stateJson, setStateJson] = useState<string>('Loading SQLite sandbox state...');

  async function loadState() {
    const res = await apiFetch('/api/v1/sandbox/state');
    setStateJson(JSON.stringify(await res.json(), null, 2));
  }

  async function resetSandbox() {
    await apiFetch('/api/v1/sandbox/reset', { method: 'POST' });
    await loadState();
  }

  useEffect(() => {
    void loadState();
  }, []);

  return (
    <div>
      <h1 className="editorial-h1">Database Explorer (node:sqlite)</h1>
      <p className="subtitle-text">
        Inspect normalized relational tables with PRAGMA foreign_keys = ON and reset deterministic seed data.
      </p>
      <div className="pill-row">
        <button type="button" className="btn-paper btn-positive" onClick={loadState}>
          Refresh State
        </button>
        <button type="button" className="btn-paper btn-danger" onClick={resetSandbox}>
          Reset Sandbox (/api/v1/sandbox/reset)
        </button>
      </div>
      <pre className="code-block">{stateJson}</pre>
    </div>
  );
}
