'use client';

import React, { useState } from 'react';
import { apiFetch } from '@/lib/apiClient';

export default function GrpcLabPage() {
  const [productId, setProductId] = useState(1);
  const [output, setOutput] = useState<string>('');

  async function fetchProto() {
    const res = await apiFetch('/api/grpc/proto');
    setOutput(await res.text());
  }

  async function callGetStock() {
    const res = await apiFetch('/api/grpc/inventory.InventoryService/GetStock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: productId }),
    });
    setOutput(JSON.stringify(await res.json(), null, 2));
  }

  return (
    <div>
      <h1 className="editorial-h1">gRPC &amp; Connect RPC Lab</h1>
      <p className="subtitle-text">Inspect inventory.proto and invoke unary GetStock over Connect JSON/gRPC.</p>
      <div className="viz-toolbar">
        <input
          type="number"
          min={1}
          value={productId}
          onChange={(e) => setProductId(Number(e.target.value))}
          className="input-paper"
          aria-label="Product ID"
        />
        <button type="button" className="btn-paper btn-positive" onClick={callGetStock}>
          Call InventoryService/GetStock
        </button>
        <button type="button" className="btn-paper" onClick={fetchProto}>
          View .proto Contract
        </button>
      </div>
      {output && <pre className="code-block">{output}</pre>}
    </div>
  );
}
