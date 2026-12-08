'use client';

import React, { useState } from 'react';
import { apiFetch } from '@/lib/apiClient';

const EXERCISES = [
  { id: 'seat-decrement', prompt: 'What SQL WHERE condition prevents overselling the last workshop seat?', placeholder: 'e.g. seats_left >= 1' },
  { id: 'http-201', prompt: 'Which HTTP status code confirms a new reservation was durably created?', placeholder: 'e.g. 201' },
  { id: 'idempotency-header', prompt: 'Which HTTP header prevents duplicate bookings on retry?', placeholder: 'e.g. Idempotency-Key' },
];

export default function CodingLabPage() {
  const [selectedId, setSelectedId] = useState(EXERCISES[0].id);
  const [answer, setAnswer] = useState('');
  const [output, setOutput] = useState<string>('');

  const current = EXERCISES.find((e) => e.id === selectedId) ?? EXERCISES[0];

  async function evaluate() {
    const res = await apiFetch('/api/v1/lab/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ exerciseId: selectedId, answer }),
    });
    setOutput(JSON.stringify({ status: res.status, ...(await res.json()) }, null, 2));
  }

  return (
    <div>
      <h1 className="editorial-h1">Controlled Exercise Evaluator</h1>
      <p className="subtitle-text">
        Predefined safe exercises with deterministic assertion checks. Arbitrary <code>node:vm</code> execution is intentionally disabled because <code>node:vm</code> is not a security boundary.
      </p>

      <div className="pill-row">
        {EXERCISES.map((ex) => (
          <button
            key={ex.id}
            type="button"
            className={`btn-paper ${selectedId === ex.id ? 'btn-positive' : ''}`}
            onClick={() => {
              setSelectedId(ex.id);
              setAnswer('');
              setOutput('');
            }}
          >
            {ex.id}
          </button>
        ))}
      </div>

      <div className="paper-card">
        <p><strong>{current.prompt}</strong></p>
        <div className="viz-toolbar">
          <input
            aria-label="Exercise answer"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder={current.placeholder}
            className="input-paper"
            style={{ flex: 1 }}
          />
          <button type="button" className="btn-paper btn-positive" onClick={evaluate}>
            Evaluate Answer
          </button>
        </div>
        {output && <pre className="code-block">{output}</pre>}
      </div>
    </div>
  );
}
