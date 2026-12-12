import { NextResponse } from 'next/server';

interface Bucket {
  timestamps: number[];
}

const globalForRateLimit = globalThis as unknown as {
  __storeRateLimitMap?: Map<string, Bucket>;
};

const buckets =
  globalForRateLimit.__storeRateLimitMap ??
  (globalForRateLimit.__storeRateLimitMap = new Map<string, Bucket>());

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  return realIp || 'unknown';
}

export function checkRateLimit(
  key: string,
  options: { limit: number; windowMs: number }
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const windowStart = now - options.windowMs;
  const existing = buckets.get(key);
  const fresh = existing
    ? existing.timestamps.filter((ts) => ts > windowStart)
    : [];

  if (fresh.length >= options.limit) {
    const oldest = fresh[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + options.windowMs - now) / 1000)
    );
    buckets.set(key, { timestamps: fresh });
    return { allowed: false, retryAfterSeconds };
  }

  fresh.push(now);
  buckets.set(key, { timestamps: fresh });

  // Opportunistic pruning when map grows large
  if (buckets.size > 5000) {
    for (const [k, b] of buckets.entries()) {
      if (b.timestamps.every((ts) => ts <= windowStart)) {
        buckets.delete(k);
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function rateLimitResponse(retryAfterSeconds: number) {
  return NextResponse.json(
    {
      error: 'Too many requests. Please wait a moment and try again.',
    },
    {
      status: 429,
      headers: {
        'Retry-After': String(retryAfterSeconds),
      },
    }
  );
}
