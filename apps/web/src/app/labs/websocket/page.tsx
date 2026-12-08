'use client';

import React, { useRef, useState } from 'react';

export default function WebSocketLabPage() {
  const [status, setStatus] = useState<'disconnected' | 'connected' | 'closed'>('disconnected');
  const [messages, setMessages] = useState<string[]>([]);
  const [input, setInput] = useState('Hello RFC 6455');
  const wsRef = useRef<WebSocket | null>(null);

  function connect() {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
    const wsUrl = apiBase.replace(/^http/, 'ws') + '/ws';
    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;
      ws.onopen = () => {
        setStatus('connected');
        setMessages((m) => [...m, `Connected to ${wsUrl}`]);
      };
      ws.onmessage = (evt) => {
        setMessages((m) => [...m, `← ${evt.data}`]);
      };
      ws.onclose = (evt) => {
        setStatus('closed');
        setMessages((m) => [
          ...m,
          `Closed with code ${evt.code}${evt.code === 1006 ? ' (1006 Abnormal Closure: no close frame received)' : ''}`,
        ]);
      };
    } catch (err) {
      setMessages((m) => [...m, `Error: ${err instanceof Error ? err.message : 'WS failed'}`]);
    }
  }

  function sendMsg() {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(input);
      setMessages((m) => [...m, `→ ${input}`]);
    }
  }

  return (
    <div>
      <h1 className="editorial-h1">WebSocket Lab (RFC 6455)</h1>
      <div className="callout-box callout-warning">
        <strong>Environment Notice:</strong> Persistent <code>WS /ws</code> upgrades require running the local Node.js backend (<code>npm run dev</code>). Stateless serverless functions do not hold long-lived WebSocket connections.
      </div>
      <div className="callout-box callout-supporting">
        <strong>What is Close Code 1006?</strong> Code <code>1006</code> (Abnormal Closure) means the underlying TCP connection dropped without a clean RFC 6455 close frame—commonly caused by a serverless timeout, offline backend, or proxy reset.
      </div>

      <div className="viz-toolbar">
        <span className="pill pill-mono">Status: {status}</span>
        <button type="button" className="btn-paper btn-positive" onClick={connect}>Connect WS /ws</button>
        <input aria-label="WebSocket message" value={input} onChange={(e) => setInput(e.target.value)} className="input-paper" />
        <button type="button" className="btn-paper" onClick={sendMsg} disabled={status !== 'connected'}>Send Frame</button>
      </div>

      <pre className="code-block">{messages.length ? messages.join('\n') : 'No frames yet.'}</pre>
    </div>
  );
}
