import { NextResponse } from 'next/server';
import { PaymentMethod, PaymentStatus } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { verifyRazorpayPaymentSignature } from '@/lib/razorpay';
import { markOrderPaid } from '@/services/orders';
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from '@/lib/rate-limit';

const verifySchema = z.object({
  orderId: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`rzp-verify:${ip}`, {
    limit: 20,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds);
  }

  try {
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: 'Missing Razorpay verification fields.' },
        { status: 400 }
      );
    }

    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = parsed.data;

    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        paymentMethod: true,
        paymentStatus: true,
        paymentRef: true,
      },
    });

    if (!existingOrder) {
      return NextResponse.json(
        { ok: false, error: 'Order not found.' },
        { status: 404 }
      );
    }

    if (existingOrder.paymentMethod !== PaymentMethod.ONLINE) {
      return NextResponse.json(
        { ok: false, error: 'Order does not use online payment.' },
        { status: 400 }
      );
    }

    // Bind the browser-supplied Razorpay order ID to the server-created Order
    if (
      existingOrder.paymentStatus !== PaymentStatus.PAID &&
      existingOrder.paymentRef &&
      existingOrder.paymentRef !== razorpay_order_id
    ) {
      return NextResponse.json(
        { ok: false, error: 'Razorpay order mismatch.' },
        { status: 400 }
      );
    }

    const isSignatureValid = verifyRazorpayPaymentSignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    if (!isSignatureValid) {
      return NextResponse.json(
        { ok: false, error: 'Invalid payment signature.' },
        { status: 400 }
      );
    }

    const { order } = await markOrderPaid(existingOrder.id, razorpay_payment_id);

    return NextResponse.json({ ok: true, order });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : 'Unable to verify payment.',
      },
      { status: 500 }
    );
  }
}
