'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

export default function FrontendLabsPage() {
  const [padding, setPadding] = useState(16);
  const [border, setBorder] = useState(4);
  const [width, setWidth] = useState(240);
  const [boxSizing, setBoxSizing] = useState<'border-box' | 'content-box'>('border-box');
  const [narrowContainer, setNarrowContainer] = useState(false);

  const boxRef = useRef<HTMLDivElement | null>(null);
  const [measured, setMeasured] = useState<{ outerW: number; outerH: number; contentW: number }>({
    outerW: 240,
    outerH: 0,
    contentW: 200,
  });

  useEffect(() => {
    if (!boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    const outerW = Math.round(rect.width);
    const outerH = Math.round(rect.height);
    const contentW = Math.max(0, outerW - padding * 2 - border * 2);
    setMeasured({ outerW, outerH, contentW });
  }, [width, padding, border, boxSizing, narrowContainer]);

  // Real DOM event propagation with actual nested capture & bubble listeners
  const parentRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [useCapture, setUseCapture] = useState(true);
  const [captureLog, setCaptureLog] = useState<string[]>([]);

  useEffect(() => {
    const parent = parentRef.current;
    const form = formRef.current;
    const btn = btnRef.current;
    if (!parent || !form || !btn) return;

    const logPhase = (name: string) => (e: Event) => {
      const phase =
        e.eventPhase === Event.CAPTURING_PHASE
          ? 'capture'
          : e.eventPhase === Event.AT_TARGET
            ? 'target'
            : 'bubble';
      setCaptureLog((prev) => [...prev, `${prev.length + 1}. ${name} (${phase})`]);
    };

    const onParentCap = logPhase('Parent <div>');
    const onFormCap = logPhase('Form <form>');
    const onBtnTarget = logPhase('Button <button>');
    const onFormBub = logPhase('Form <form>');
    const onParentBub = logPhase('Parent <div>');

    if (useCapture) {
      parent.addEventListener('click', onParentCap, { capture: true });
      form.addEventListener('click', onFormCap, { capture: true });
    }
    btn.addEventListener('click', onBtnTarget);
    form.addEventListener('click', onFormBub);
    parent.addEventListener('click', onParentBub);

    return () => {
      parent.removeEventListener('click', onParentCap, { capture: true });
      form.removeEventListener('click', onFormCap, { capture: true });
      btn.removeEventListener('click', onBtnTarget);
      form.removeEventListener('click', onFormBub);
      parent.removeEventListener('click', onParentBub);
    };
  }, [useCapture]);

  // Event Loop experiment
  const [loopLog, setLoopLog] = useState<string[]>([]);
  function runEventLoopOrder() {
    const trace: string[] = [];
    trace.push('1. Synchronous call stack');
    setTimeout(() => {
      trace.push('4. Macrotask (setTimeout 0ms)');
      setLoopLog([...trace]);
    }, 0);
    Promise.resolve().then(() => {
      trace.push('3. Microtask (Promise.then)');
      setLoopLog([...trace]);
    });
    trace.push('2. Sync script end (before microtasks)');
    setLoopLog([...trace]);
  }

  return (
    <div>
      <h1 className="editorial-h1">Frontend Interactive Labs</h1>
      <p className="subtitle-text">
        Measure real DOM geometry (`getBoundingClientRect`), record genuine capture/target/bubble events, and observe the JavaScript event loop.
      </p>

      <div className="cards-grid" style={{ marginBottom: 'var(--space-14)' }}>
        <section className="paper-card">
          <div className="pill-row">
            <span className="pill">Measured DOM Geometry</span>
            <span className="pill pill-mono">{boxSizing}</span>
          </div>
          <h2 style={{ fontSize: 'var(--text-heading-sm)' }}>CSS Box Model Lab</h2>

          <div className="pill-row" style={{ marginBottom: '10px' }}>
            <button
              type="button"
              className={`btn-paper ${boxSizing === 'border-box' ? 'btn-positive' : ''}`}
              onClick={() => setBoxSizing('border-box')}
            >
              box-sizing: border-box
            </button>
            <button
              type="button"
              className={`btn-paper ${boxSizing === 'content-box' ? 'btn-positive' : ''}`}
              onClick={() => setBoxSizing('content-box')}
            >
              box-sizing: content-box
            </button>
            <button
              type="button"
              className={`btn-paper ${narrowContainer ? 'btn-positive' : ''}`}
              onClick={() => setNarrowContainer((n) => !n)}
            >
              {narrowContainer ? 'Narrow Container: 220px' : 'Container: Full'}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
            <label>
              CSS `width`: {width}px
              <input type="range" min={140} max={300} value={width} onChange={(e) => setWidth(Number(e.target.value))} style={{ width: '100%' }} />
            </label>
            <label>
              Padding: {padding}px
              <input type="range" min={4} max={32} value={padding} onChange={(e) => setPadding(Number(e.target.value))} style={{ width: '100%' }} />
            </label>
            <label>
              Border: {border}px
              <input type="range" min={1} max={10} value={border} onChange={(e) => setBorder(Number(e.target.value))} style={{ width: '100%' }} />
            </label>
          </div>

          <div
            style={{
              width: narrowContainer ? '220px' : '100%',
              maxWidth: '100%',
              overflowX: 'auto',
              padding: '8px',
              border: '1px dashed var(--color-border-strong)',
              background: 'var(--color-background-secondary)',
            }}
          >
            <div
              ref={boxRef}
              data-testid="measured-box"
              style={{
                boxSizing,
                width: `${width}px`,
                padding: `${padding}px`,
                border: `${border}px solid var(--color-text-danger)`,
                background: 'var(--color-surface-processing)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <div style={{ background: 'var(--color-surface-positive)', padding: '6px', fontSize: 'var(--text-caption)' }}>
                Content ({measured.contentW}px)
              </div>
            </div>
          </div>

          <div className="callout-box callout-neutral" style={{ marginTop: '10px', marginBottom: 0 }}>
            <strong>Measured (`getBoundingClientRect`):</strong> Outer = <strong>{measured.outerW}px × {measured.outerH}px</strong> · Content = <strong>{measured.contentW}px</strong>
          </div>
        </section>

        <section className="paper-card">
          <span className="pill">Real Nested Listeners</span>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>DOM Event Propagation Lab</h2>
          <p className="subtitle-text">Click the nested button below to record real browser `eventPhase` dispatch order.</p>

          <div className="pill-row" style={{ marginBottom: '10px' }}>
            <button
              type="button"
              className={`btn-paper ${!useCapture ? 'btn-positive' : ''}`}
              onClick={() => {
                setCaptureLog([]);
                setUseCapture(false);
              }}
            >
              Bubble Only
            </button>
            <button
              type="button"
              className={`btn-paper ${useCapture ? 'btn-positive' : ''}`}
              onClick={() => {
                setCaptureLog([]);
                setUseCapture(true);
              }}
            >
              Capture + Bubble
            </button>
          </div>

          <div
            ref={parentRef}
            style={{
              padding: '12px',
              border: '2px solid var(--color-border-strong)',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-background-secondary)',
            }}
          >
            <div style={{ fontSize: 'var(--text-caption)', marginBottom: '6px' }}>Parent &lt;div&gt;</div>
            <form
              ref={formRef}
              onSubmit={(e) => e.preventDefault()}
              style={{
                padding: '10px',
                border: '1px solid var(--color-border-default)',
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-surface-supporting)',
              }}
            >
              <div style={{ fontSize: 'var(--text-caption)', marginBottom: '6px' }}>Form &lt;form&gt;</div>
              <button
                ref={btnRef}
                type="button"
                className="btn-paper btn-positive"
              >
                Click Real Target &lt;button&gt;
              </button>
              <button
                type="button"
                className="btn-paper"
                style={{ marginLeft: '8px' }}
                onClick={() => setCaptureLog([])}
              >
                Clear Log
              </button>
            </form>
          </div>

          <pre className="code-block" data-testid="real-event-log">
            {captureLog.length ? captureLog.join('\n') : 'Click the nested Target <button> above to record real DOM events.'}
          </pre>
        </section>
      </div>

      <section className="paper-card">
        <span className="pill">Browser Runtime</span>
        <h2 style={{ fontSize: 'var(--text-heading-sm)', marginTop: '8px' }}>Event Loop &amp; Layout Lessons</h2>
        <div className="pill-row">
          <button type="button" className="btn-paper btn-positive" onClick={runEventLoopOrder}>
            Run Tasks vs Microtasks
          </button>
          <Link href="/frontend/f02-06-flexbox" className="btn-paper">
            Flexbox Lesson →
          </Link>
          <Link href="/frontend/f02-07-grid" className="btn-paper">
            CSS Grid Lesson →
          </Link>
          <Link href="/frontend/f04-06-event-loop" className="btn-paper">
            Event Loop Lesson →
          </Link>
        </div>
        {loopLog.length > 0 && <pre className="code-block">{loopLog.join('\n')}</pre>}
      </section>
    </div>
  );
}
