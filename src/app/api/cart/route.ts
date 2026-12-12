import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from '@/lib/rate-limit';
import { getProductsByIds } from '@/services/products';

const cartPayloadSchema = z.object({
  productIds: z.array(z.string().trim().min(1).max(64)).max(50).default([]),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`cart:${ip}`, {
    limit: 60,
    windowMs: 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds);
  }

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = cartPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { valid: false, error: 'Invalid product IDs.' },
        { status: 400 }
      );
    }

    const products = await getProductsByIds(parsed.data.productIds);
    return NextResponse.json({ valid: true, products });
  } catch {
    return NextResponse.json({ valid: false }, { status: 400 });
  }
}
