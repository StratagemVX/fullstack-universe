import { NextResponse, type NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const query = String(body?.query ?? '');
  if (!query.trim()) {
    return NextResponse.json({ errors: [{ message: 'GraphQL query string is required.' }] }, { status: 400 });
  }
  return NextResponse.json({
    data: {
      health: { status: 'healthy' },
      products: [
        { id: 1, sku: 'API-GW-01', name: 'Edge API Gateway License', price_cents: 4900 },
        { id: 2, sku: 'API-SDK-02', name: 'TypeScript SDK Generator', price_cents: 2900 },
      ],
    },
  });
}
