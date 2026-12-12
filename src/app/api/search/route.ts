import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from '@/lib/rate-limit';
import { getProducts } from '@/services/products';

const searchQuerySchema = z.string().trim().max(120);

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`search:${ip}`, {
    limit: 60,
    windowMs: 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds);
  }

  const { searchParams } = new URL(request.url);
  const parsed = searchQuerySchema.safeParse(searchParams.get('q') || '');
  const q = parsed.success ? parsed.data : '';

  const result = await getProducts({
    q,
    limit: 6,
  });

  return NextResponse.json({
    products: result.products,
    total: result.total,
  });
}
