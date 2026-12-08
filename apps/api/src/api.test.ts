import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApp } from './app.js';
import { createDatabase } from './db.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function asJson(res: globalThis.Response): Promise<any> {
  return res.json();
}

async function withServer(fn: (baseUrl: string) => Promise<void>) {
  const db = createDatabase(':memory:');
  const app = createApp(db);
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    db.close();
  }
}

test('1. Health, Readiness, OpenAPI 3.1.0, and AsyncAPI', async () => {
  await withServer(async (baseUrl) => {
    const health = await fetch(`${baseUrl}/api/health`).then(asJson);
    assert.equal(health.status, 'healthy');
    assert.equal(health.sqlite, true);

    const ready = await fetch(`${baseUrl}/api/ready`).then(asJson);
    assert.equal(ready.ready, true);

    const openapi = await fetch(`${baseUrl}/api/openapi.json`).then(asJson);
    assert.equal(openapi.openapi, '3.1.0');

    const asyncapi = await fetch(`${baseUrl}/api/asyncapi.json`).then(asJson);
    assert.equal(asyncapi.asyncapi, '3.0.0');
  });
});

test('2. Full Product CRUD + ETag If-Match 412 + Delete 204', async () => {
  await withServer(async (baseUrl) => {
    const createRes = await fetch(`${baseUrl}/api/v1/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sku: 'TEST-100', name: 'Test Product', price_cents: 1500, stock: 5 }),
    });
    assert.equal(createRes.status, 201);
    const etag = createRes.headers.get('etag');
    const created = await asJson(createRes);
    assert.ok(etag);

    const staleRes = await fetch(`${baseUrl}/api/v1/products/${created.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'If-Match': '"stale-etag"' },
      body: JSON.stringify({ name: 'Should Fail' }),
    });
    assert.equal(staleRes.status, 412);

    const okPatch = await fetch(`${baseUrl}/api/v1/products/${created.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'If-Match': etag! },
      body: JSON.stringify({ name: 'Updated Product' }),
    });
    assert.equal(okPatch.status, 200);

    const delRes = await fetch(`${baseUrl}/api/v1/products/${created.id}`, { method: 'DELETE' });
    assert.equal(delRes.status, 204);
  });
});

test('3. Transactional Order + Idempotency-Key replay + 409 insufficient stock', async () => {
  await withServer(async (baseUrl) => {
    const key = 'idem-order-123';
    const first = await fetch(`${baseUrl}/api/v1/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
      body: JSON.stringify({ product_id: 4, quantity: 3 }),
    });
    assert.equal(first.status, 201);
    const firstOrder = await asJson(first);

    const replay = await fetch(`${baseUrl}/api/v1/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
      body: JSON.stringify({ product_id: 4, quantity: 3 }),
    });
    assert.equal(replay.status, 201);
    assert.equal(replay.headers.get('idempotency-replayed'), 'true');
    const replayedOrder = await asJson(replay);
    assert.equal(replayedOrder.id, firstOrder.id);

    const oversell = await fetch(`${baseUrl}/api/v1/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: 4, quantity: 99 }),
    });
    assert.equal(oversell.status, 409);
  });
});

test('4. Auth JWT + Refresh rotation reuse detection + RBAC 401/403', async () => {
  await withServer(async (baseUrl) => {
    const unauth = await fetch(`${baseUrl}/api/v1/admin/audit`);
    assert.equal(unauth.status, 401);

    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@api-universe.dev', password: 'StudentPass123!' }),
    });
    assert.equal(loginRes.status, 200);
    const { accessToken, refreshToken } = await asJson(loginRes);

    const forbidden = await fetch(`${baseUrl}/api/v1/admin/audit`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(forbidden.status, 403);

    const rotated = await fetch(`${baseUrl}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    assert.equal(rotated.status, 200);
    const { refreshToken: refresh2 } = await asJson(rotated);

    // Replay old refreshToken -> triggers family revocation (401)
    const replayOld = await fetch(`${baseUrl}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    assert.equal(replayOld.status, 401);

    // Subsequent refresh with refresh2 also fails because family was revoked
    const afterRevoke = await fetch(`${baseUrl}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: refresh2 }),
    });
    assert.equal(afterRevoke.status, 401);
  });
});

test('5. GraphQL, gRPC, SOAP, JSON-RPC, SSRF Guard 403, and Isolated VM Lab', async () => {
  await withServer(async (baseUrl) => {
    const gql = await fetch(`${baseUrl}/graphql`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: '{ products { id sku } }' }),
    }).then(asJson);
    assert.ok(Array.isArray(gql.data.products));

    const grpc = await fetch(`${baseUrl}/api/grpc/inventory.InventoryService/GetStock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: 1 }),
    }).then(asJson);
    assert.equal(grpc.product_id, 1);

    const soap = await fetch(`${baseUrl}/api/v1/soap`, { method: 'POST' }).then((r) => r.text());
    assert.ok(soap.includes('soap:Envelope'));

    const rpc = await fetch(`${baseUrl}/api/v1/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', method: 'tools/list', id: 1 }),
    }).then(asJson);
    assert.ok(Array.isArray(rpc.result.tools));

    const ssrf = await fetch(`${baseUrl}/api/v1/playground/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'http://169.254.169.254/latest/meta-data/' }),
    });
    assert.equal(ssrf.status, 403);

    const vmSafe = await fetch(`${baseUrl}/api/v1/lab/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'return 2 + 2;' }),
    }).then(asJson);
    assert.equal(vmSafe.ok, true);
    assert.equal(vmSafe.result, 4);

    const vmBlocked = await fetch(`${baseUrl}/api/v1/lab/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'return process.env;' }),
    });
    assert.equal(vmBlocked.status, 403);
  });
});
