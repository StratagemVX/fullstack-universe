'use client';

import React, { useState } from 'react';
import { apiFetch } from '@/lib/apiClient';

export default function WebhooksLabPage() {
  const [eventType, setEventType] = useState('order.created');
  const [output, setOutput] = useState<string>('');

  async function dispatchWebhook() {
    const res = await apiFetch('/api/v1/webhooks/dispatch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventType, payload: { orderId: 42, totalCents: 4900 } }),
    });
    const data = await res.json();
    setOutput(JSON.stringify(data, null, 2));
  }

  async function loadDeliveries() {
    const res = await apiFetch('/api/v1/webhooks/deliveries');
    setOutput(JSON.stringify(await res.json(), null, 2));
  }

  return (
    <div>
      <h1 className="editorial-h1">Signed Webhooks Lab (HMAC-SHA256)</h1>
      <p className="subtitle-text">Dispatch HMAC-SHA256 signed webhook payloads and inspect delivery logs.</p>
      <div className="viz-toolbar">
        <input aria-label="Event type" value={eventType} onChange={(e) => setEventType(e.target.value)} className="input-paper" />
        <button type="button" className="btn-paper btn-positive" onClick={dispatchWebhook}>Dispatch Signed Webhook</button>
        <button type="button" className="btn-paper" onClick={loadDeliveries}>Load Deliveries</button>
      </div>
      {output && <pre className="code-block">{output}</pre>}
    </div>
  );
}
