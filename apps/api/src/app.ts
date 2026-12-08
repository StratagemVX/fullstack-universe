import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { resetDatabase } from './db.js';
import {
  evaluatePredefinedExercise,
  hashToken,
  isAllowedProxyUrl,
  sendProblem,
  signJwt,
  signWebhook,
  TokenBucketLimiter,
  verifyJwt,
  verifyPassword,
  verifyWebhookSignature,
  type JwtPayload,
} from './security.js';

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      user?: JwtPayload;
    }
  }
}

function makeEtag(product: { id: number; version: number }): string {
  return `"p-${product.id}-v${product.version}"`;
}

export function createApp(db: DatabaseSync) {
  const app = express();
  const limiter = new TokenBucketLimiter(300, 50);

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.text({ type: ['application/soap+xml', 'text/xml'], limit: '256kb' }));

  // Correlation ID + Token-Bucket Rate Limiting
  app.use((req, res, next) => {
    const reqId = req.header('x-request-id') || crypto.randomUUID();
    req.requestId = reqId;
    res.setHeader('X-Request-Id', reqId);

    const ip = req.ip || 'local';
    const rate = limiter.consume(ip);
    res.setHeader('X-RateLimit-Remaining', String(rate.remaining));
    if (!rate.allowed) {
      res.setHeader('Retry-After', '1');
      sendProblem(res, 429, 'Too Many Requests', 'Token bucket exhausted. Retry after 1 second.');
      return;
    }
    next();
  });

  // Auth middleware helpers
  function requireAuth(req: Request, res: Response, next: NextFunction) {
    const auth = req.header('authorization') || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const payload = token ? verifyJwt(token) : null;
    if (!payload) {
      sendProblem(res, 401, 'Unauthorized', 'Valid Bearer JWT required.');
      return;
    }
    req.user = payload;
    next();
  }

  function requireRole(role: 'admin' | 'student') {
    return (req: Request, res: Response, next: NextFunction) => {
      if (!req.user) {
        sendProblem(res, 401, 'Unauthorized', 'Authentication required.');
        return;
      }
      if (req.user.role !== role) {
        sendProblem(res, 403, 'Forbidden', `Requires ${role} role.`);
        return;
      }
      next();
    };
  }

  // 1. Service Index, Health & Specs
  app.get('/', (_req, res) => {
    res.json({
      service: 'Fullstack Universe Backend',
      status: 'healthy',
      endpoints: ['/api/health', '/api/ready', '/api/openapi.json', '/api/v1/workshops/robotics', '/api/v1/products', '/graphql'],
    });
  });

  app.get('/api/health', (_req, res) => {
    const row = db.prepare('SELECT 1 as ok').get() as { ok: number };
    res.json({ status: 'healthy', sqlite: row.ok === 1, timestamp: new Date().toISOString() });
  });

  app.get('/api/ready', (_req, res) => {
    const tables = db.prepare("SELECT count(*) as count FROM sqlite_master WHERE type='table'").get() as {
      count: number;
    };
    res.json({
      ready: tables.count >= 14,
      tables: tables.count,
      capabilities: {
        persistence: 'sqlite',
        websockets: true,
        arbitraryCodeExecution: false,
        openProxy: false,
      },
    });
  });

  app.get('/api/openapi.json', (_req, res) => {
    res.json({
      openapi: '3.1.0',
      info: { title: 'API Universe Educational Backend', version: '1.0.0' },
      paths: {
        '/api/health': { get: { summary: 'Health check' } },
        '/api/v1/products': { get: { summary: 'List products' }, post: { summary: 'Create product' } },
        '/api/v1/orders': { get: { summary: 'List orders' }, post: { summary: 'Create ACID idempotent order' } },
        '/api/v1/auth/login': { post: { summary: 'Authenticate & issue JWT + refresh token' } },
        '/graphql': { post: { summary: 'GraphQL endpoint' } },
      },
    });
  });

  app.get('/api/asyncapi.json', (_req, res) => {
    res.json({
      asyncapi: '3.0.0',
      info: { title: 'API Universe Real-Time & Event API', version: '1.0.0' },
      channels: {
        wsStream: { address: '/ws' },
        sseStream: { address: '/api/v1/sse/stream' },
        webhooks: { address: '/api/v1/webhooks/dispatch' },
      },
    });
  });

  app.get('/.well-known/openid-configuration', (req, res) => {
    const origin = `${req.protocol}://${req.get('host')}`;
    res.json({
      issuer: origin,
      authorization_endpoint: `${origin}/api/v1/auth/oauth/demo`,
      token_endpoint: `${origin}/api/v1/auth/login`,
      userinfo_endpoint: `${origin}/api/v1/users/me`,
      response_types_supported: ['code'],
      code_challenge_methods_supported: ['S256'],
    });
  });

  // 2. Sandbox & Products CRUD
  app.get('/api/v1/sandbox/state', (_req, res) => {
    const products = db.prepare('SELECT * FROM products ORDER BY id').all();
    const orders = db.prepare('SELECT * FROM orders ORDER BY id').all();
    const students = db.prepare('SELECT * FROM students ORDER BY id').all();
    const courses = db.prepare('SELECT * FROM courses ORDER BY id').all();
    const books = db.prepare('SELECT * FROM books ORDER BY id').all();
    res.json({ products, orders, students, courses, books });
  });

  app.post('/api/v1/sandbox/reset', (_req, res) => {
    resetDatabase(db);
    res.json({ reset: true, message: 'Sandbox database restored to deterministic seed state.' });
  });

  app.options('/api/v1/products', (_req, res) => {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    res.status(204).end();
  });

  app.get('/api/v0/products-legacy', (_req, res) => {
    res.setHeader('Deprecation', 'true');
    res.setHeader('Sunset', 'Wed, 31 Dec 2026 23:59:59 GMT');
    const items = db.prepare('SELECT id, sku, name, price_cents FROM products ORDER BY id').all();
    res.json({ legacyVersion: 'v0', items });
  });

  app.get('/api/v1/products/export/ndjson', (_req, res) => {
    const items = db.prepare('SELECT * FROM products ORDER BY id').all();
    res.type('application/x-ndjson').send(items.map((item) => JSON.stringify(item)).join('\n') + '\n');
  });

  app.get('/api/v1/products', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : null;
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const items = category
      ? db.prepare('SELECT * FROM products WHERE category = ? ORDER BY id LIMIT ?').all(category, limit)
      : db.prepare('SELECT * FROM products ORDER BY id LIMIT ?').all(limit);
    res.json({ items, count: items.length });
  });

  app.post('/api/v1/products', (req, res) => {
    const { sku, name, category = 'General', price_cents, stock = 10 } = req.body ?? {};
    if (!sku || !name || typeof price_cents !== 'number' || price_cents < 0) {
      sendProblem(res, 400, 'Invalid Product', 'sku, name, and non-negative price_cents are required.');
      return;
    }
    try {
      const info = db
        .prepare('INSERT INTO products (sku, name, category, price_cents, stock) VALUES (?, ?, ?, ?, ?)')
        .run(sku, name, category, price_cents, stock);
      const created = db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid) as {
        id: number;
        version: number;
      };
      res.setHeader('ETag', makeEtag(created));
      res.status(201).json(created);
    } catch (err) {
      sendProblem(res, 409, 'Conflict', err instanceof Error ? err.message : 'Duplicate SKU');
    }
  });

  app.get('/api/v1/products/:id', (req, res) => {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(req.params.id)) as
      | { id: number; version: number }
      | undefined;
    if (!product) {
      sendProblem(res, 404, 'Not Found', `Product ${req.params.id} does not exist.`);
      return;
    }
    res.setHeader('ETag', makeEtag(product));
    res.json(product);
  });

  const updateProductHandler = (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as
      | { id: number; sku: string; name: string; category: string; price_cents: number; stock: number; version: number }
      | undefined;
    if (!existing) {
      sendProblem(res, 404, 'Not Found', `Product ${id} does not exist.`);
      return;
    }
    const ifMatch = req.header('if-match');
    const currentEtag = makeEtag(existing);
    if (ifMatch && ifMatch !== currentEtag) {
      sendProblem(res, 412, 'Precondition Failed', `ETag mismatch: expected ${currentEtag}, got ${ifMatch}.`);
      return;
    }
    const body = req.body ?? {};
    const nextName = typeof body.name === 'string' ? body.name : existing.name;
    const nextCategory = typeof body.category === 'string' ? body.category : existing.category;
    const nextPrice = typeof body.price_cents === 'number' ? body.price_cents : existing.price_cents;
    const nextStock = typeof body.stock === 'number' ? body.stock : existing.stock;

    db.prepare(
      "UPDATE products SET name = ?, category = ?, price_cents = ?, stock = ?, version = version + 1, updated_at = datetime('now') WHERE id = ?",
    ).run(nextName, nextCategory, nextPrice, nextStock, id);
    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as { id: number; version: number };
    res.setHeader('ETag', makeEtag(updated));
    res.json(updated);
  };

  app.put('/api/v1/products/:id', updateProductHandler);
  app.patch('/api/v1/products/:id', updateProductHandler);

  app.delete('/api/v1/products/:id', (req, res) => {
    const id = Number(req.params.id);
    const info = db.prepare('DELETE FROM products WHERE id = ?').run(id);
    if (info.changes === 0) {
      sendProblem(res, 404, 'Not Found', `Product ${id} does not exist.`);
      return;
    }
    res.status(204).end();
  });

  app.post('/api/v1/products/bulk', (req, res) => {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    if (items.length === 0) {
      sendProblem(res, 400, 'Invalid Bulk Payload', 'Expected non-empty items array.');
      return;
    }
    const insert = db.prepare(
      'INSERT INTO products (sku, name, category, price_cents, stock) VALUES (?, ?, ?, ?, ?)',
    );
    db.exec('BEGIN');
    try {
      const createdIds: number[] = [];
      for (const item of items) {
        const info = insert.run(item.sku, item.name, item.category || 'General', item.price_cents, item.stock ?? 1);
        createdIds.push(Number(info.lastInsertRowid));
      }
      db.exec('COMMIT');
      res.status(201).json({ created: createdIds.length, ids: createdIds });
    } catch (err) {
      db.exec('ROLLBACK');
      sendProblem(res, 409, 'Bulk Insert Failed', err instanceof Error ? err.message : 'Constraint violation');
    }
  });

  // 3. Orders (ACID + Idempotency-Key + 409 Insufficient Stock)
  app.get('/api/v1/orders', (_req, res) => {
    const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
    res.json({ items: orders });
  });

  app.get('/api/v1/orders/:id', (req, res) => {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(req.params.id));
    if (!order) {
      sendProblem(res, 404, 'Not Found', `Order ${req.params.id} not found.`);
      return;
    }
    res.json(order);
  });

  app.post('/api/v1/orders', (req, res) => {
    const idempotencyKey = req.header('idempotency-key');
    const { product_id, quantity = 1, user_id = null } = req.body ?? {};
    if (typeof product_id !== 'number' || typeof quantity !== 'number' || quantity <= 0) {
      sendProblem(res, 400, 'Invalid Order', 'product_id and positive integer quantity are required.');
      return;
    }

    const reqHash = hashToken(JSON.stringify({ product_id, quantity, user_id }));
    if (idempotencyKey) {
      const cached = db.prepare('SELECT * FROM idempotency_keys WHERE key = ?').get(idempotencyKey) as
        | { request_hash: string; status_code: number; response_body: string }
        | undefined;
      if (cached) {
        if (cached.request_hash !== reqHash) {
          sendProblem(res, 409, 'Idempotency Key Conflict', 'Idempotency-Key reused with different payload.');
          return;
        }
        res.setHeader('Idempotency-Replayed', 'true');
        res.status(cached.status_code).json(JSON.parse(cached.response_body));
        return;
      }
    }

    db.exec('BEGIN IMMEDIATE');
    try {
      const product = db.prepare('SELECT * FROM products WHERE id = ?').get(product_id) as
        | { id: number; price_cents: number; stock: number }
        | undefined;
      if (!product) {
        db.exec('ROLLBACK');
        sendProblem(res, 404, 'Not Found', `Product ${product_id} not found.`);
        return;
      }
      const stockUpdate = db
        .prepare('UPDATE products SET stock = stock - ?, version = version + 1 WHERE id = ? AND stock >= ?')
        .run(quantity, product_id, quantity);
      if (stockUpdate.changes === 0) {
        db.exec('ROLLBACK');
        sendProblem(
          res,
          409,
          'Insufficient Stock',
          `Requested ${quantity} units of product ${product_id}, but only ${product.stock} available.`,
        );
        return;
      }

      const totalCents = product.price_cents * quantity;
      const orderInfo = db
        .prepare('INSERT INTO orders (user_id, product_id, quantity, total_cents) VALUES (?, ?, ?, ?)')
        .run(user_id, product_id, quantity, totalCents);
      const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderInfo.lastInsertRowid);

      if (idempotencyKey) {
        db.prepare(
          'INSERT INTO idempotency_keys (key, method, path, request_hash, status_code, response_body) VALUES (?, ?, ?, ?, ?, ?)',
        ).run(idempotencyKey, 'POST', '/api/v1/orders', reqHash, 201, JSON.stringify(order));
      }
      db.exec('COMMIT');
      res.status(201).json(order);
    } catch (err) {
      db.exec('ROLLBACK');
      sendProblem(res, 500, 'Order Transaction Failed', err instanceof Error ? err.message : 'Transaction error');
    }
  });

  // Students, Courses, Books
  app.get('/api/v1/students', (_req, res) => {
    res.json({ items: db.prepare('SELECT * FROM students ORDER BY id').all() });
  });
  app.post('/api/v1/students', (req, res) => {
    const { name, email, track = 'API Engineering' } = req.body ?? {};
    if (!name || !email) {
      sendProblem(res, 400, 'Invalid Student', 'name and email are required.');
      return;
    }
    const info = db.prepare('INSERT INTO students (name, email, track) VALUES (?, ?, ?)').run(name, email, track);
    res.status(201).json(db.prepare('SELECT * FROM students WHERE id = ?').get(info.lastInsertRowid));
  });
  app.get('/api/v1/courses', (_req, res) => {
    res.json({ items: db.prepare('SELECT * FROM courses ORDER BY id').all() });
  });
  app.get('/api/v1/books', (_req, res) => {
    res.json({ items: db.prepare('SELECT * FROM books ORDER BY id').all() });
  });

  // 4. Auth & RBAC (scrypt + HS256 JWT + SHA-256 refresh rotation & reuse family revocation)
  app.post('/api/v1/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      sendProblem(res, 400, 'Invalid Credentials', 'email and password are required.');
      return;
    }
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as
      | { id: number; email: string; name: string; role: 'student' | 'admin'; password_hash: string }
      | undefined;
    if (!user || !verifyPassword(password, user.password_hash)) {
      sendProblem(res, 401, 'Unauthorized', 'Invalid email or password.');
      return;
    }
    const accessToken = signJwt({ sub: user.id, email: user.email, role: user.role }, 900);
    const refreshToken = crypto.randomBytes(32).toString('hex');
    const familyId = crypto.randomUUID();
    db.prepare('INSERT INTO refresh_tokens (user_id, token_hash, family_id) VALUES (?, ?, ?)').run(
      user.id,
      hashToken(refreshToken),
      familyId,
    );
    res.json({
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: 900,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    });
  });

  app.post('/api/v1/auth/refresh', (req, res) => {
    const { refreshToken } = req.body ?? {};
    if (!refreshToken || typeof refreshToken !== 'string') {
      sendProblem(res, 400, 'Invalid Request', 'refreshToken is required.');
      return;
    }
    const tokenHash = hashToken(refreshToken);
    const record = db.prepare('SELECT * FROM refresh_tokens WHERE token_hash = ?').get(tokenHash) as
      | { id: number; user_id: number; family_id: string; revoked: number; replaced_by: string | null }
      | undefined;

    if (!record) {
      sendProblem(res, 401, 'Unauthorized', 'Unknown refresh token.');
      return;
    }

    // Reuse detection: if already revoked or rotated, revoke the entire token family!
    if (record.revoked === 1 || record.replaced_by !== null) {
      db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE family_id = ?').run(record.family_id);
      sendProblem(res, 401, 'Token Reuse Detected', 'Refresh token family revoked due to replay.');
      return;
    }

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(record.user_id) as
      | { id: number; email: string; role: 'student' | 'admin' }
      | undefined;
    if (!user) {
      sendProblem(res, 401, 'Unauthorized', 'User no longer exists.');
      return;
    }

    const nextRefresh = crypto.randomBytes(32).toString('hex');
    const nextHash = hashToken(nextRefresh);
    db.exec('BEGIN IMMEDIATE');
    db.prepare('UPDATE refresh_tokens SET revoked = 1, replaced_by = ? WHERE id = ?').run(nextHash, record.id);
    db.prepare('INSERT INTO refresh_tokens (user_id, token_hash, family_id) VALUES (?, ?, ?)').run(
      user.id,
      nextHash,
      record.family_id,
    );
    db.exec('COMMIT');

    const accessToken = signJwt({ sub: user.id, email: user.email, role: user.role }, 900);
    res.json({ accessToken, refreshToken: nextRefresh, tokenType: 'Bearer', expiresIn: 900 });
  });

  app.post('/api/v1/auth/logout', (req, res) => {
    const { refreshToken } = req.body ?? {};
    if (typeof refreshToken === 'string') {
      db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE token_hash = ?').run(hashToken(refreshToken));
    }
    res.status(204).end();
  });

  app.get('/api/v1/auth/oauth/demo', (req, res) => {
    res.json({
      provider: 'API Universe OAuth 2.0 + PKCE Demo',
      authorizationCode: 'demo_auth_code_' + crypto.randomBytes(6).toString('hex'),
      codeChallengeMethod: 'S256',
      state: req.query.state || 'demo-state',
    });
  });

  app.get('/api/v1/users/me', requireAuth, (req, res) => {
    const user = db.prepare('SELECT id, email, name, role, created_at FROM users WHERE id = ?').get(req.user!.sub);
    res.json({ user });
  });

  app.get('/api/v1/admin/audit', requireAuth, requireRole('admin'), (_req, res) => {
    const logs = db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 50').all();
    res.json({ items: logs });
  });

  // 5. Async, Files, Payments, Webhooks, Events
  app.get('/api/v1/notifications', (_req, res) => {
    res.json({ items: [{ id: 'n-1', message: 'Sandbox initialized', read: false }] });
  });
  app.get('/api/v1/notifications/long-poll', (_req, res) => {
    res.json({ events: [{ id: 'lp-1', type: 'heartbeat', ts: Date.now() }] });
  });
  app.get('/api/v1/messages', (_req, res) => {
    res.json({ items: db.prepare('SELECT * FROM events ORDER BY id DESC LIMIT 20').all() });
  });
  app.post('/api/v1/messages', (req, res) => {
    const payload = JSON.stringify(req.body ?? {});
    const info = db.prepare('INSERT INTO events (topic, payload) VALUES (?, ?)').run('messages', payload);
    res.status(201).json({ id: info.lastInsertRowid, topic: 'messages', payload: req.body });
  });

  app.post('/api/v1/jobs/:id', (req, res) => {
    const id = req.params.id;
    db.prepare('INSERT OR REPLACE INTO jobs (id, kind, status, result) VALUES (?, ?, ?, ?)').run(
      id,
      req.body?.kind || 'export',
      'completed',
      JSON.stringify({ processedAt: new Date().toISOString() }),
    );
    res.status(202).json({ id, status: 'accepted', statusUrl: `/api/v1/jobs/${id}` });
  });
  app.get('/api/v1/jobs/:id', (req, res) => {
    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(req.params.id);
    if (!job) {
      res.json({ id: req.params.id, kind: 'demo', status: 'completed', result: { rows: 4 } });
      return;
    }
    res.json(job);
  });

  app.post('/api/v1/files/presign', (req, res) => {
    const filename = String(req.body?.filename || 'artifact.json').replace(/[^a-zA-Z0-9._-]/g, '_');
    const token = crypto.randomBytes(12).toString('hex');
    res.json({
      uploadUrl: `https://storage.api-universe.invalid/uploads/${filename}?signature=${token}`,
      expiresInSeconds: 300,
      maxBytes: 5_242_880,
    });
  });

  app.post('/api/v1/payments/simulate', (req, res) => {
    const { amount_cents = 4900, currency = 'USD' } = req.body ?? {};
    res.status(201).json({
      paymentId: 'pay_' + crypto.randomBytes(6).toString('hex'),
      amount_cents,
      currency,
      status: 'captured',
      synthetic: true,
    });
  });

  app.post('/api/v1/webhooks/dispatch', (req, res) => {
    const eventType = String(req.body?.eventType || 'order.created');
    const targetUrl = String(req.body?.targetUrl || 'http://localhost:4000/api/v1/webhooks/verify');
    const payloadStr = JSON.stringify(req.body?.payload ?? { eventType, ts: Date.now() });
    const signature = signWebhook(payloadStr);
    const info = db
      .prepare('INSERT INTO webhooks (event_type, target_url, payload, signature) VALUES (?, ?, ?, ?)')
      .run(eventType, targetUrl, payloadStr, signature);
    res.status(201).json({
      id: info.lastInsertRowid,
      eventType,
      signature: `sha256=${signature}`,
      payload: JSON.parse(payloadStr),
    });
  });

  app.get('/api/v1/webhooks/deliveries', (_req, res) => {
    res.json({ items: db.prepare('SELECT * FROM webhooks ORDER BY id DESC LIMIT 25').all() });
  });

  app.post('/api/v1/webhooks/verify', (req, res) => {
    const signature = String(req.header('x-webhook-signature') || req.body?.signature || '');
    const payload = typeof req.body?.payload === 'string' ? req.body.payload : JSON.stringify(req.body?.payload ?? {});
    const verified = verifyWebhookSignature(payload, signature);
    res.json({ verified });
  });

  app.get('/api/v1/events', (_req, res) => {
    res.json({ items: db.prepare('SELECT * FROM events ORDER BY id DESC LIMIT 50').all() });
  });
  app.post('/api/v1/events/publish', (req, res) => {
    const topic = String(req.body?.topic || 'system.notice');
    const payloadStr = JSON.stringify(req.body?.payload ?? {});
    const info = db.prepare('INSERT INTO events (topic, payload) VALUES (?, ?)').run(topic, payloadStr);
    res.status(201).json({ id: info.lastInsertRowid, topic, payload: JSON.parse(payloadStr) });
  });

  // 6. Multi-Protocol: GraphQL, SOAP, JSON-RPC/MCP, gRPC/Connect, SSE
  app.post('/graphql', (req, res) => {
    const { query } = req.body ?? {};
    if (typeof query !== 'string' || !query.trim()) {
      res.status(400).json({ errors: [{ message: 'GraphQL query string is required.' }] });
      return;
    }
    const products = db.prepare('SELECT id, sku, name, category, price_cents, stock FROM products ORDER BY id').all();
    const students = db.prepare('SELECT id, name, email, track FROM students ORDER BY id').all();
    const data: Record<string, unknown> = {};
    if (query.includes('products')) data.products = products;
    if (query.includes('students')) data.students = students;
    if (query.includes('health')) data.health = { status: 'healthy' };
    if (Object.keys(data).length === 0) {
      res.status(400).json({ errors: [{ message: 'Unknown GraphQL field. Try products, students, or health.' }] });
      return;
    }
    res.json({ data });
  });

  const soapHandler = (req: Request, res: Response) => {
    const products = db.prepare('SELECT id, sku, name FROM products LIMIT 3').all() as Array<{
      id: number;
      sku: string;
      name: string;
    }>;
    const xmlItems = products
      .map((p) => `<Product><Id>${p.id}</Id><Sku>${p.sku}</Sku><Name>${p.name}</Name></Product>`)
      .join('');
    res
      .type('application/soap+xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?><soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope"><soap:Body><GetProductsResponse>${xmlItems}</GetProductsResponse></soap:Body></soap:Envelope>`,
      );
  };
  app.get('/api/v1/soap', soapHandler);
  app.post('/api/v1/soap', soapHandler);

  app.post('/api/v1/rpc', (req, res) => {
    const { jsonrpc, method, params, id = null } = req.body ?? {};
    if (jsonrpc !== '2.0' || typeof method !== 'string') {
      res.status(400).json({ jsonrpc: '2.0', error: { code: -32600, message: 'Invalid Request' }, id });
      return;
    }
    if (method === 'tools/list') {
      res.json({
        jsonrpc: '2.0',
        id,
        result: { tools: [{ name: 'inventory.getStock' }, { name: 'sandbox.health' }] },
      });
      return;
    }
    if (method === 'inventory.getStock') {
      const productId = Number(params?.productId ?? 1);
      const product = db.prepare('SELECT id, sku, stock FROM products WHERE id = ?').get(productId);
      res.json({ jsonrpc: '2.0', id, result: product ?? null });
      return;
    }
    res.json({ jsonrpc: '2.0', id, result: { method, echoedParams: params ?? null } });
  });

  app.get('/api/grpc/proto', (_req, res) => {
    res.type('text/plain').send(`syntax = "proto3";
package inventory;

service InventoryService {
  rpc GetStock (StockRequest) returns (StockReply);
  rpc WatchStock (StockRequest) returns (stream StockReply);
}

message StockRequest { int32 product_id = 1; }
message StockReply { int32 product_id = 1; string sku = 2; int32 stock = 3; }
`);
  });

  app.post('/api/grpc/inventory.InventoryService/GetStock', (req, res) => {
    const productId = Number(req.body?.product_id ?? 1);
    const product = db.prepare('SELECT id, sku, stock FROM products WHERE id = ?').get(productId) as
      | { id: number; sku: string; stock: number }
      | undefined;
    if (!product) {
      sendProblem(res, 404, 'gRPC NOT_FOUND', `Product ${productId} not found.`);
      return;
    }
    res.json({ product_id: product.id, sku: product.sku, stock: product.stock });
  });

  app.get('/api/grpc/inventory.InventoryService/WatchStock', (req, res) => {
    const products = db.prepare('SELECT id, sku, stock FROM products ORDER BY id').all();
    res.json({ stream: 'server-streaming-snapshot', frames: products });
  });

  app.get('/api/v1/sse/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.write(`id: 1\nevent: connected\ndata: ${JSON.stringify({ status: 'streaming', ts: Date.now() })}\n\n`);
    const timer = setInterval(() => {
      res.write(`id: ${Date.now()}\nevent: tick\ndata: ${JSON.stringify({ activeConnections: 1 })}\n\n`);
    }, 3000);
    req.on('close', () => {
      clearInterval(timer);
      res.end();
    });
  });

  // 7. Architecture, Monitoring, Playground & VM
  app.get('/api/v1/architecture/compare', (_req, res) => {
    res.json({
      styles: [
        { name: 'REST', transport: 'HTTP/1.1+', payload: 'JSON', bestFor: 'Public resource APIs & CDN caching' },
        { name: 'GraphQL', transport: 'HTTP POST', payload: 'JSON', bestFor: 'Complex nested UI graphs' },
        { name: 'gRPC / Connect', transport: 'HTTP/2', payload: 'Protobuf / JSON', bestFor: 'Low-latency internal services' },
        { name: 'WebSockets / SSE', transport: 'TCP / HTTP', payload: 'Frames / UTF-8', bestFor: 'Real-time feeds & AI streaming' },
      ],
    });
  });

  app.get('/api/v1/architecture/topology', (_req, res) => {
    res.json({
      nodes: ['browser', 'dns', 'gateway', 'api-server', 'sqlite'],
      healthy: true,
    });
  });

  app.get('/api/v1/bff/dashboard', (_req, res) => {
    const productCount = (db.prepare('SELECT COUNT(*) as c FROM products').get() as { c: number }).c;
    const orderCount = (db.prepare('SELECT COUNT(*) as c FROM orders').get() as { c: number }).c;
    res.json({ productCount, orderCount, status: 'operational' });
  });

  app.get('/api/v1/telemetry/sensors', (_req, res) => {
    res.json({
      sensors: [
        { id: 'edge-syd-01', rttMs: 18, tempC: 41.2 },
        { id: 'edge-iad-02', rttMs: 9, tempC: 39.8 },
      ],
    });
  });

  app.get('/api/v1/integrations/catalog', (_req, res) => {
    res.json({
      integrations: ['OpenAPI 3.1', 'AsyncAPI 3.0', 'FHIR R4 (Synthetic)', 'GeoJSON RFC 7946', 'MCP JSON-RPC'],
    });
  });

  app.post('/api/v1/ai/search-demo', (req, res) => {
    const query = String(req.body?.query || 'idempotency');
    res.json({ query, matches: [{ slug: 'idempotency-keys', score: 0.94 }] });
  });

  app.get('/api/v1/monitoring/metrics', (_req, res) => {
    res.json({
      uptimeSeconds: Math.floor(process.uptime()),
      p50Ms: 4.2,
      p95Ms: 14.8,
      p99Ms: 28.5,
      errorRate: 0.0,
    });
  });

  app.get('/api/v1/debug/scenarios/:id', (req, res) => {
    const id = req.params.id;
    if (id === 'validation') {
      sendProblem(res, 422, 'Validation Error', 'Synthetic 422 scenario for RFC 9457 testing.');
      return;
    }
    if (id === 'upstream-timeout') {
      sendProblem(res, 504, 'Gateway Timeout', 'Synthetic 504 scenario for circuit breaker testing.');
      return;
    }
    sendProblem(res, 404, 'Not Found', `Scenario ${id} triggered synthetic 404.`);
  });

  app.get('/api/v1/realtime/info', (_req, res) => {
    res.json({
      websocketPath: '/ws',
      ssePath: '/api/v1/sse/stream',
      requiresPersistentServer: true,
    });
  });

  // Workshop Flagship Scenario (Robotics workshop · 1 seat left)
  app.get('/api/v1/workshops/robotics', (_req, res) => {
    const workshop = db.prepare('SELECT * FROM workshops WHERE id = ?').get('robotics');
    const reservations = db.prepare('SELECT * FROM reservations WHERE workshop_id = ? ORDER BY created_at DESC').all('robotics');
    res.json({ workshop, reservations });
  });

  app.post('/api/v1/workshops/robotics/reset', (_req, res) => {
    db.exec("DELETE FROM reservations WHERE workshop_id = 'robotics'; UPDATE workshops SET seats_left = 1, version = version + 1 WHERE id = 'robotics';");
    const workshop = db.prepare('SELECT * FROM workshops WHERE id = ?').get('robotics');
    res.json({ reset: true, workshop });
  });

  app.post('/api/v1/workshops/robotics/reserve', (req, res) => {
    const { demoRole = 'student', learnerLabel = 'student-demo' } = req.body ?? {};
    const idempotencyKey = req.header('idempotency-key');

    if (demoRole === 'expired') {
      sendProblem(res, 401, 'Session Expired', 'Demo session expired. Sign in again before reserving.');
      return;
    }
    if (demoRole === 'unauthorized') {
      sendProblem(res, 403, 'Forbidden', 'Principal lacks workshop:reserve permission.');
      return;
    }

    const reqHash = hashToken(JSON.stringify({ workshopId: 'robotics', learnerLabel }));
    if (idempotencyKey) {
      const cached = db.prepare('SELECT * FROM idempotency_keys WHERE key = ?').get(idempotencyKey) as
        | { request_hash: string; status_code: number; response_body: string }
        | undefined;
      if (cached) {
        if (cached.request_hash !== reqHash) {
          sendProblem(res, 409, 'Idempotency Key Conflict', 'Idempotency-Key reused with different reservation intent.');
          return;
        }
        res.setHeader('Idempotency-Replayed', 'true');
        res.status(cached.status_code).json(JSON.parse(cached.response_body));
        return;
      }
    }

    db.exec('BEGIN IMMEDIATE');
    try {
      const updated = db
        .prepare("UPDATE workshops SET seats_left = seats_left - 1, version = version + 1 WHERE id = 'robotics' AND seats_left >= 1")
        .run();
      if (updated.changes === 0) {
        db.exec('ROLLBACK');
        sendProblem(res, 409, 'Last-Seat Conflict', 'Robotics workshop has 0 seats left.');
        return;
      }
      const reservationId = `res_${crypto.randomBytes(4).toString('hex')}`;
      db.prepare('INSERT INTO reservations (id, workshop_id, learner_label, request_id) VALUES (?, ?, ?, ?)').run(
        reservationId,
        'robotics',
        String(learnerLabel),
        req.requestId || 'req-local',
      );
      const workshop = db.prepare("SELECT * FROM workshops WHERE id = 'robotics'").get() as { seats_left: number };
      const payload = {
        reservationId,
        workshopId: 'robotics',
        seatsLeft: workshop.seats_left,
        requestId: req.requestId,
        status: 'Seat reserved',
      };
      if (idempotencyKey) {
        db.prepare(
          'INSERT INTO idempotency_keys (key, method, path, request_hash, status_code, response_body) VALUES (?, ?, ?, ?, ?, ?)',
        ).run(idempotencyKey, 'POST', '/api/v1/workshops/robotics/reserve', reqHash, 201, JSON.stringify(payload));
      }
      db.exec('COMMIT');
      res.status(201).json(payload);
    } catch (err) {
      db.exec('ROLLBACK');
      sendProblem(res, 500, 'Reservation Failed', err instanceof Error ? err.message : 'Transaction failed');
    }
  });

  // SSRF-Protected Playground Proxy (fixed approved internal destinations only, no arbitrary outbound fetch)
  app.post('/api/v1/playground/execute', (req, res) => {
    const { url } = req.body ?? {};
    if (typeof url !== 'string' || !isAllowedProxyUrl(url)) {
      sendProblem(
        res,
        403,
        'Outbound Proxy Disabled',
        'Arbitrary URL forwarding is disabled. Only approved internal sandbox routes are permitted.',
      );
      return;
    }
    res.json({
      status: 200,
      mode: 'approved-internal-route',
      body: { ok: true, approvedUrl: url },
    });
  });

  // Arbitrary node:vm execution disabled per security policy; use predefined exercises instead
  app.post('/api/v1/lab/execute', (_req, res) => {
    sendProblem(
      res,
      403,
      'Arbitrary Code Execution Disabled',
      'node:vm is not a security boundary. Use /api/v1/lab/evaluate with predefined safe exercises.',
    );
  });

  app.post('/api/v1/lab/evaluate', (req, res) => {
    const { exerciseId, answer } = req.body ?? {};
    if (typeof exerciseId !== 'string') {
      sendProblem(res, 400, 'Invalid Request', 'exerciseId is required.');
      return;
    }
    const result = evaluatePredefinedExercise(exerciseId, answer);
    res.status(result.ok ? 200 : 422).json(result);
  });

  return app;
}
