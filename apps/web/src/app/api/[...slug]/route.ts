import { NextResponse, type NextRequest } from 'next/server';

const SEED_PRODUCTS = [
  { id: 1, sku: 'API-GW-01', name: 'Edge API Gateway License', category: 'Infrastructure', price_cents: 4900, stock: 25, version: 1 },
  { id: 2, sku: 'API-SDK-02', name: 'TypeScript SDK Generator', category: 'Developer Tools', price_cents: 2900, stock: 40, version: 1 },
  { id: 3, sku: 'API-OBS-03', name: 'OpenTelemetry Collector Pack', category: 'Observability', price_cents: 7900, stock: 12, version: 1 },
  { id: 4, sku: 'API-SEC-04', name: 'Zero-Trust WAF Ruleset', category: 'Security', price_cents: 9900, stock: 5, version: 1 },
];

let fallbackWorkshopSeats = 1;
const fallbackReservations: Array<{ id: string; learnerLabel: string }> = [];
const fallbackIdempotency = new Map<string, { status: number; body: Record<string, unknown> }>();

function isAllowedProxy(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    const port = parsed.port || '80';
    return parsed.protocol === 'http:' && (host === 'localhost' || host === '127.0.0.1') && port === '4000';
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest, context: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await context.params;
  const path = '/' + slug.join('/');

  if (path === '/health') {
    return NextResponse.json({ status: 'healthy', mode: 'serverless-fallback', timestamp: new Date().toISOString() });
  }
  if (path === '/ready') {
    return NextResponse.json({ ready: true, mode: 'serverless-fallback' });
  }
  if (path === '/v1/products') {
    return NextResponse.json({ items: SEED_PRODUCTS, count: SEED_PRODUCTS.length });
  }
  if (path.startsWith('/v1/products/')) {
    const id = Number(path.split('/').pop());
    const found = SEED_PRODUCTS.find((p) => p.id === id);
    if (!found) return NextResponse.json({ status: 404, title: 'Not Found' }, { status: 404 });
    return NextResponse.json(found);
  }
  if (path === '/v1/workshops/robotics') {
    return NextResponse.json({
      workshop: { id: 'robotics', title: 'Robotics workshop', seats_left: fallbackWorkshopSeats },
      reservations: fallbackReservations,
      mode: 'serverless-fallback',
    });
  }
  if (path === '/v1/sandbox/state') {
    return NextResponse.json({ products: SEED_PRODUCTS, orders: [], mode: 'serverless-fallback' });
  }
  if (path === '/v1/monitoring/metrics') {
    return NextResponse.json({ p50Ms: 4.2, p95Ms: 14.8, p99Ms: 28.5, errorRate: 0.0, mode: 'serverless-fallback' });
  }
  if (path === '/v1/realtime/info') {
    return NextResponse.json({
      websocketPath: '/ws',
      ssePath: '/api/v1/sse/stream',
      requiresPersistentServer: true,
      serverlessFallback: true,
    });
  }
  if (path === '/v1/admin/audit') {
    return NextResponse.json({ status: 401, title: 'Unauthorized', detail: 'Bearer JWT required.' }, { status: 401 });
  }
  if (path.startsWith('/v1/debug/scenarios/')) {
    const scenario = path.split('/').pop();
    const status = scenario === 'validation' ? 422 : scenario === 'upstream-timeout' ? 504 : 404;
    return NextResponse.json(
      { type: `https://api-universe.dev/problems/${status}`, title: 'Synthetic Scenario', status, detail: `Scenario ${scenario}` },
      { status },
    );
  }

  if (path === '/v1/admin/audit') {
    return NextResponse.json(
      {
        type: 'about:blank',
        title: 'Unauthorized',
        status: 401,
        detail: 'Valid Bearer JWT with admin role required.',
        mode: 'serverless-fallback',
      },
      { status: 401 },
    );
  }

  if (path === '/v1/auth/login' || path === '/v1/auth/refresh') {
    return NextResponse.json(
      {
        type: 'about:blank',
        title: 'Standalone Backend Required',
        status: 501,
        detail: 'Full scrypt + HS256 JWT + SHA-256 refresh token rotation requires the standalone Express + SQLite backend (npm run dev on port 4000).',
        mode: 'serverless-fallback',
      },
      { status: 501 },
    );
  }

  return NextResponse.json(
    {
      type: 'about:blank',
      title: 'Not Found',
      status: 404,
      detail: `Route /api${path} is not implemented on the serverless fallback.`,
      mode: 'serverless-fallback',
    },
    { status: 404 },
  );
}

export async function POST(req: NextRequest, context: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await context.params;
  const path = '/' + slug.join('/');

  if (path === '/v1/workshops/robotics/reset') {
    fallbackWorkshopSeats = 1;
    fallbackReservations.length = 0;
    fallbackIdempotency.clear();
    return NextResponse.json({
      reset: true,
      workshop: { id: 'robotics', title: 'Robotics workshop', seats_left: fallbackWorkshopSeats },
      mode: 'serverless-fallback',
    });
  }

  if (path === '/v1/workshops/robotics/reserve') {
    const body = await req.json().catch(() => ({}));
    const demoRole = String(body?.demoRole ?? 'student');
    const learnerLabel = String(body?.learnerLabel ?? 'student-demo');
    const idemKey = req.headers.get('idempotency-key');

    if (demoRole === 'expired') {
      return NextResponse.json({ status: 401, title: 'Session Expired', detail: 'Demo session expired.' }, { status: 401 });
    }
    if (demoRole === 'unauthorized') {
      return NextResponse.json({ status: 403, title: 'Forbidden', detail: 'Insufficient permission.' }, { status: 403 });
    }
    if (idemKey && fallbackIdempotency.has(idemKey)) {
      const cached = fallbackIdempotency.get(idemKey)!;
      return NextResponse.json(cached.body, { status: cached.status, headers: { 'Idempotency-Replayed': 'true' } });
    }
    if (fallbackWorkshopSeats < 1) {
      return NextResponse.json({ status: 409, title: 'Last-Seat Conflict', detail: '0 seats left.' }, { status: 409 });
    }
    fallbackWorkshopSeats -= 1;
    const reservationId = `res_fb_${Date.now().toString(36)}`;
    fallbackReservations.unshift({ id: reservationId, learnerLabel });
    const payload = {
      reservationId,
      workshopId: 'robotics',
      seatsLeft: fallbackWorkshopSeats,
      status: 'Seat reserved',
      mode: 'serverless-fallback',
    };
    if (idemKey) fallbackIdempotency.set(idemKey, { status: 201, body: payload });
    return NextResponse.json(payload, { status: 201 });
  }

  if (path === '/v1/lab/evaluate') {
    const body = await req.json().catch(() => ({}));
    const expected: Record<string, string> = {
      'seat-decrement': 'seats_left >= 1',
      'http-201': '201',
      'idempotency-header': 'Idempotency-Key',
    };
    const target = expected[String(body?.exerciseId ?? '')];
    const ok = Boolean(target) && String(body?.answer ?? '').trim() === target;
    return NextResponse.json(
      { ok, mode: 'fixture', expected: target, message: ok ? 'Passed predefined fixture check.' : 'Check expected value.' },
      { status: ok ? 200 : 422 },
    );
  }

  if (path === '/v1/lab/execute') {
    return NextResponse.json(
      { ok: false, error: 'Isolated node:vm execution is disabled (403) in serverless fallback. Run local Express backend.' },
      { status: 403 },
    );
  }

  if (path === '/v1/playground/execute') {
    const body = await req.json().catch(() => ({}));
    if (!isAllowedProxy(String(body?.url ?? ''))) {
      return NextResponse.json(
        { status: 403, title: 'SSRF Blocked', detail: 'Outbound proxy strictly allowlisted to localhost:4000.' },
        { status: 403 },
      );
    }
    return NextResponse.json({ status: 200, body: { proxied: true, url: body.url } });
  }

  if (path === '/v1/admin/audit') {
    return NextResponse.json(
      {
        type: 'about:blank',
        title: 'Unauthorized',
        status: 401,
        detail: 'Valid Bearer JWT with admin role required.',
        mode: 'serverless-fallback',
      },
      { status: 401 },
    );
  }

  if (path === '/v1/auth/login' || path === '/v1/auth/refresh') {
    return NextResponse.json(
      {
        type: 'about:blank',
        title: 'Standalone Backend Required',
        status: 501,
        detail: 'Full scrypt + HS256 JWT + SHA-256 refresh token rotation requires the standalone Express + SQLite backend (npm run dev on port 4000).',
        mode: 'serverless-fallback',
      },
      { status: 501 },
    );
  }

  return NextResponse.json(
    {
      type: 'about:blank',
      title: 'Not Found',
      status: 404,
      detail: `Route /api${path} is not implemented on the serverless fallback.`,
      mode: 'serverless-fallback',
    },
    { status: 404 },
  );
}
