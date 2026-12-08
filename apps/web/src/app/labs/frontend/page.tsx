'use client';

import React, { useState } from 'react';

export default function FrontendLabsPage() {
  const [padding, setPadding] = useState(16);
  const [border, setBorder] = useState(2);
  const [width, setWidth] = useState(240);
  const [captureLog, setCaptureLog] = useState<string[]>([]);

  function triggerEventDemo(useCapture: boolean) {
    setCaptureLog(
      useCapture
        ? ['1. Parent (capture)', '2. Form (capture)', '3. Button (target)', '4. Form (bubble)', '5. Parent (bubble)']
        : ['1. Button (target)', '2. Form (bubble)', '3. Parent (bubble)'],
    );
  }

  return (
    <div>
      <h1 className="editorial-h1">Frontend Interactive Labs</h1>
      <p className="subtitle-text">
        Experiment with CSS Box Model geometry and DOM Event Propagation without leaving the browser.
      </p>

      <div className="cards-grid">
        <section className="paper-card">
          <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>CSS Box Model Lab</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
            <label>
              Content Width: {width}px
              <input type="range" min={160} max={320} value={width} onChange={(e) => setWidth(Number(e.target.value))} style={{ width: '100%' }} />
            </label>
            <label>
              Padding: {padding}px
              <input type="range" min={4} max={32} value={padding} onChange={(e) => setPadding(Number(e.target.value))} style={{ width: '100%' }} />
            </label>
            <label>
              Border: {border}px
              <input type="range" min={1} max={8} value={border} onChange={(e) => setBorder(Number(e.target.value))} style={{ width: '100%' }} />
            </label>
          </div>
          <div
            style={{
              width: `${width}px`,
              maxWidth: '100%',
              padding: `${padding}px`,
              border: `${border}px solid var(--color-border-strong)`,
              background: 'var(--color-surface-positive)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            Total outer box: {width + padding * 2 + border * 2}px
          </div>
        </section>

        <section className="paper-card">
          <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>DOM Event Propagation Lab</h2>
          <p className="subtitle-text">Compare capture-phase vs bubble-phase listener order.</p>
          <div className="pill-row">
            <button type="button" className="btn-paper btn-positive" onClick={() => triggerEventDemo(false)}>
              Run Bubble Order
            </button>
            <button type="button" className="btn-paper" onClick={() => triggerEventDemo(true)}>
              Run Capture + Bubble Order
            </button>
          </div>
          <pre className="code-block">{captureLog.length ? captureLog.join('\n') : 'Click a mode above to inspect handler order.'}</pre>
        </section>
      </div>
    </div>
  );
}
