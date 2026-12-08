'use client';

import React, { useState } from 'react';
import { apiFetch } from '@/lib/apiClient';

export default function DebuggingLabPage() {
  const [output, setOutput] = useState<string>('');

  async function triggerScenario(id: string) {
    const res = await apiFetch(`/api/v1/debug/scenarios/${id}`);
    const data = await res.json();
    setOutput(JSON.stringify({ httpStatus: res.status, contentType: res.headers.get('content-type'), body: data }, null, 2));
  }

  return (
    <div>
      <h1 className="editorial-h1">Debugging Lab (RFC 9457 Problem Details)</h1>
      <p className="subtitle-text">
        Trigger realistic 422, 404, and 504 failure scenarios and inspect machine-readable Problem Details envelopes.
      </p>
      <div className="pill-row">
        <button type="button" className="btn-paper" onClick={() => triggerScenario('validation')}>
          Trigger 422 Validation Error
        </button>
        <button type="button" className="btn-paper" onClick={() => triggerScenario('upstream-timeout')}>
          Trigger 504 Gateway Timeout
        </button>
        <button type="button" className="btn-paper" onClick={() => triggerScenario('not-found')}>
          Trigger 404 Not Found
        </button>
      </div>
      {output && <pre className="code-block">{output}</pre>}
    </div>
  );
}
