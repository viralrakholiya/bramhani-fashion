import { NextResponse } from 'next/server';
import { PaymentMethod } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { verifyRazorpayWebhookSignature } from '@/lib/razorpay';
import { markOrderPaid, markOrderPaymentFailed } from '@/services/orders';

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        status?: string;
        captured?: boolean;
        notes?: Record<string, unknown>;
      };
    };
    order?: {
      entity?: {
        id?: string;
        receipt?: string;
        amount?: number;
        notes?: Record<string, unknown>;
      };
    };
  };
}

function asStr(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-razorpay-signature');

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json(
        { received: false, error: 'Invalid webhook signature.' },
        { status: 400 }
      );
    }

    let event: RazorpayWebhookPayload;
    try {
      event = JSON.parse(rawBody) as RazorpayWebhookPayload;
    } catch {
      return NextResponse.json(
        { received: false, error: 'Invalid JSON payload.' },
        { status: 400 }
      );
    }

    const eventName = event.event ?? '';
    if (
      eventName !== 'payment.captured' &&
      eventName !== 'order.paid' &&
      eventName !== 'payment.failed'
    ) {
      return NextResponse.json({ received: true, ignored: true });
    }

    const paymentEntity = event.payload?.payment?.entity;
    const orderEntity = event.payload?.order?.entity;

    const rzpPaymentId = asStr(paymentEntity?.id);
    const rzpOrderId =
      asStr(paymentEntity?.order_id) ?? asStr(orderEntity?.id);
    const noteOrderId =
      asStr(paymentEntity?.notes?.orderId) ?? asStr(orderEntity?.notes?.orderId);
    const receiptOrNoteOrderNumber =
      asStr(orderEntity?.receipt) ??
      asStr(paymentEntity?.notes?.orderNumber) ??
      asStr(orderEntity?.notes?.orderNumber);

    const lookupConditions = [
      ...(noteOrderId ? [{ id: noteOrderId }] : []),
      ...(receiptOrNoteOrderNumber
        ? [{ orderNumber: receiptOrNoteOrderNumber }]
        : []),
      ...(rzpOrderId ? [{ paymentRef: rzpOrderId }] : []),
      ...(rzpPaymentId ? [{ paymentRef: rzpPaymentId }] : []),
    ];

    if (lookupConditions.length === 0) {
      return NextResponse.json({ received: true, ignored: true });
    }

    const order = await prisma.order.findFirst({
      where: { OR: lookupConditions },
      select: { id: true, paymentMethod: true },
    });

    if (!order || order.paymentMethod !== PaymentMethod.ONLINE) {
      return NextResponse.json({ received: true, ignored: true });
    }

    if (eventName === 'payment.captured' || eventName === 'order.paid') {
      const amountPaise =
        typeof paymentEntity?.amount === 'number'
          ? paymentEntity.amount
          : typeof orderEntity?.amount === 'number'
            ? orderEntity.amount
            : undefined;

      const { alreadyPaid } = await markOrderPaid(
        order.id,
        rzpPaymentId || rzpOrderId || 'razorpay_webhook',
        amountPaise
      );

      return NextResponse.json({ received: true, alreadyPaid });
    }

    if (eventName === 'payment.failed') {
      const { skipped } = await markOrderPaymentFailed(order.id, rzpPaymentId);
      return NextResponse.json({ received: true, skipped });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    return NextResponse.json(
      {
        received: false,
        error:
          err instanceof Error ? err.message : 'Webhook processing error.',
      },
      { status: 500 }
    );
  }
}
