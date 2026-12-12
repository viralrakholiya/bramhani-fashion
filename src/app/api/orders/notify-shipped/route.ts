import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sendOrderShippedEmail } from '@/lib/email/send';
import { safeSecretEqual } from '@/lib/security';
import { getOrderByIdOrNumber } from '@/services/orders';

const notifyShippedSchema = z.object({
  orderId: z.string().trim().min(2).max(64),
});

export async function POST(request: Request) {
  const expectedSecret = process.env.REVALIDATE_SECRET?.trim();
  const providedSecret = request.headers.get('x-revalidate-secret')?.trim();

  if (!safeSecretEqual(providedSecret, expectedSecret)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const parsed = notifyShippedSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: 'Valid orderId is required.' },
        { status: 400 }
      );
    }

    const order = await getOrderByIdOrNumber(parsed.data.orderId);
    if (!order) {
      return NextResponse.json(
        { ok: false, error: 'Order not found.' },
        { status: 404 }
      );
    }

    if (order.dbStatus !== 'SHIPPED') {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const result = await sendOrderShippedEmail(order);
    return NextResponse.json({ ok: result.ok });
  } catch (err) {
    console.warn(
      '[notify-shipped] Error sending shipped email:',
      err instanceof Error ? err.message : 'Unknown error'
    );
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
