import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from '@/lib/rate-limit';
import { getOrderByIdOrNumber } from '@/services/orders';

const idParamSchema = z.string().trim().min(2).max(64);

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`order-lookup:${ip}`, {
    limit: 30,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds);
  }

  const { id } = await params;
  const parsed = idParamSchema.safeParse(id);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid order identifier.' }, { status: 400 });
  }

  const order = await getOrderByIdOrNumber(parsed.data);
  if (!order) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }

  // Redact customer PII on public unauthenticated tracking lookup
  const publicOrder = {
    ...order,
    shippingAddress: {
      fullName: order.shippingAddress.fullName,
      phone: '',
      email: '',
      pincode: order.shippingAddress.pincode,
      addressLine1: '',
      city: order.shippingAddress.city,
      state: order.shippingAddress.state,
    },
  };

  return NextResponse.json({ order: publicOrder });
}
