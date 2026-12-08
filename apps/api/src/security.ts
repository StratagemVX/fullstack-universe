import crypto from 'node:crypto';
import type { Response } from 'express';

const JWT_SECRET = process.env.JWT_SECRET || 'api-universe-dev-jwt-secret-32-chars!!';
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || 'api-universe-dev-webhook-secret!!';

export interface JwtPayload {
  sub: number;
  email: string;
  role: 'student' | 'admin';
  iat: number;
  exp: number;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): Buffer {
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
  return Buffer.from(input.replace(/-/g, '+').replace(/_/g, '/') + pad, 'base64');
}

export function signJwt(payload: Omit<JwtPayload, 'iat' | 'exp'>, ttlSeconds = 900): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: JwtPayload = {
    ...payload,
    iat: now,
    exp: now + ttlSeconds,
  };
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(JSON.stringify(fullPayload));
  const data = `${header}.${body}`;
  const sig = base64UrlEncode(crypto.createHmac('sha256', JWT_SECRET).update(data).digest());
  return `${data}.${sig}`;
}

export function verifyJwt(token: string): JwtPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, bodyB64, sigB64] = parts;
  try {
    const header = JSON.parse(base64UrlDecode(headerB64).toString('utf8')) as { alg?: string };
    if (header.alg !== 'HS256') return null;

    const expectedSig = base64UrlEncode(
      crypto.createHmac('sha256', JWT_SECRET).update(`${headerB64}.${bodyB64}`).digest(),
    );
    const sigBuf = Buffer.from(sigB64);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const payload = JSON.parse(base64UrlDecode(bodyB64).toString('utf8')) as JwtPayload;
    if (typeof payload.exp !== 'number' || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function signWebhook(payload: string, secret = WEBHOOK_SECRET): string {
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

export function verifyWebhookSignature(payload: string, signature: string, secret = WEBHOOK_SECRET): boolean {
  const cleanSig = signature.replace(/^sha256=/, '');
  const expected = signWebhook(payload, secret);
  const sigBuf = Buffer.from(cleanSig, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

export function sendProblem(
  res: Response,
  status: number,
  title: string,
  detail: string,
  type = `https://api-universe.dev/problems/${status}`,
  instance?: string,
): void {
  res
    .status(status)
    .type('application/problem+json')
    .json({
      type,
      title,
      status,
      detail,
      instance: instance ?? res.req?.originalUrl ?? '/',
    });
}

export function isAllowedProxyUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    const port = parsed.port || '80';
    return (host === 'localhost' || host === '127.0.0.1') && port === '4000';
  } catch {
    return false;
  }
}

export function evaluatePredefinedExercise(
  exerciseId: string,
  answer: unknown,
): { ok: boolean; mode: 'fixture'; message: string; expected?: string } {
  const catalog: Record<string, { expected: string; hint: string }> = {
    'seat-decrement': {
      expected: 'seats_left >= 1',
      hint: 'Atomic reservation requires checking seats_left >= 1 inside the UPDATE WHERE clause.',
    },
    'http-201': {
      expected: '201',
      hint: 'Resource creation returns 201 Created with the created reservation ID.',
    },
    'idempotency-header': {
      expected: 'Idempotency-Key',
      hint: 'Clients send Idempotency-Key so retries do not create duplicate reservations.',
    },
  };
  const spec = catalog[exerciseId];
  if (!spec) {
    return { ok: false, mode: 'fixture', message: `Unknown predefined exercise "${exerciseId}".` };
  }
  const normalized = String(answer ?? '').trim();
  const passed = normalized === spec.expected;
  return {
    ok: passed,
    mode: 'fixture',
    expected: spec.expected,
    message: passed ? 'Passed predefined fixture check.' : spec.hint,
  };
}

export class TokenBucketLimiter {
  private buckets = new Map<string, { tokens: number; lastRefill: number }>();

  constructor(
    private readonly capacity = 120,
    private readonly refillPerSec = 20,
  ) {}

  consume(key: string): { allowed: boolean; remaining: number } {
    const now = Date.now();
    const bucket = this.buckets.get(key) ?? { tokens: this.capacity, lastRefill: now };
    const elapsed = (now - bucket.lastRefill) / 1000;
    bucket.tokens = Math.min(this.capacity, bucket.tokens + elapsed * this.refillPerSec);
    bucket.lastRefill = now;

    if (bucket.tokens < 1) {
      this.buckets.set(key, bucket);
      return { allowed: false, remaining: 0 };
    }
    bucket.tokens -= 1;
    this.buckets.set(key, bucket);
    return { allowed: true, remaining: Math.floor(bucket.tokens) };
  }
}
