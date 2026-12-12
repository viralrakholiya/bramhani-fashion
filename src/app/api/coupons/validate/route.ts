import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { validateAndCalculateCoupon } from '@/lib/coupons';
import { getSiteConfig } from '@/config/site';
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from '@/lib/rate-limit';

const validateCouponSchema = z.object({
  code: z.string().trim().min(1, 'Please enter a coupon code.').max(40),
  subtotal: z.coerce
    .number()
    .finite()
    .positive('Add items to your bag before applying a coupon.'),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`coupon:${ip}`, {
    limit: 20,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds);
  }

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = validateCouponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          valid: false,
          error:
            parsed.error.issues[0]?.message || 'Invalid coupon validation input.',
        },
        { status: 400 }
      );
    }

    const site = await getSiteConfig();
    const result = await validateAndCalculateCoupon(
      prisma,
      parsed.data.code,
      parsed.data.subtotal,
      site.currency
    );

    return NextResponse.json({
      valid: true,
      coupon: result.applied,
      discount: result.discount,
    });
  } catch (err) {
    return NextResponse.json(
      {
        valid: false,
        error:
          err instanceof Error ? err.message : 'Unable to validate coupon code.',
      },
      { status: 400 }
    );
  }
}
