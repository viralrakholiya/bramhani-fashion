import {
  OrderStatus as DbOrderStatus,
  PaymentMethod as DbPaymentMethod,
  PaymentStatus as DbPaymentStatus,
  type Prisma,
} from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { resolveImageUrl } from '@/lib/media';
import { sendOrderCreatedEmails } from '@/lib/email/send';
import type {
  Order,
  OrderStatus,
  OrderTimelineStep,
  PaymentMethodId,
} from '@/types';

type OrderWithRelations = Prisma.OrderGetPayload<{
  include: {
    customer: { select: { name: true } };
    coupon: { select: { code: true } };
    items: {
      include: {
        variant: {
          select: {
            productId: true;
            product: { select: { slug: true } };
          };
        };
      };
    };
  };
}>;

const ORDER_INCLUDE = {
  customer: { select: { name: true } },
  coupon: { select: { code: true } },
  items: {
    include: {
      variant: {
        select: {
          productId: true,
          product: { select: { slug: true } },
        },
      },
    },
  },
} satisfies Prisma.OrderInclude;

function formatTimestamp(date: Date): string {
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function mapDbStatusToStoreStatus(status: DbOrderStatus): OrderStatus {
  switch (status) {
    case DbOrderStatus.PACKED:
      return 'packed';
    case DbOrderStatus.SHIPPED:
      return 'shipped';
    case DbOrderStatus.DELIVERED:
      return 'delivered';
    case DbOrderStatus.PENDING:
    case DbOrderStatus.CONFIRMED:
    case DbOrderStatus.CANCELLED:
    case DbOrderStatus.RETURNED:
    default:
      return 'confirmed';
  }
}

function buildTimeline(row: OrderWithRelations): OrderTimelineStep[] {
  const createdLabel = formatTimestamp(row.createdAt);
  const updatedLabel = formatTimestamp(row.updatedAt);

  if (
    row.status === DbOrderStatus.CANCELLED ||
    row.status === DbOrderStatus.RETURNED
  ) {
    return [
      {
        status: 'confirmed',
        label: 'Order Placed',
        timestamp: createdLabel,
        completed: true,
      },
      {
        status: 'delivered',
        label:
          row.status === DbOrderStatus.CANCELLED
            ? 'Order Cancelled'
            : 'Order Returned',
        timestamp: updatedLabel,
        completed: true,
      },
    ];
  }

  const stageRank: Record<DbOrderStatus, number> = {
    PENDING: 0,
    CONFIRMED: 1,
    PACKED: 2,
    SHIPPED: 3,
    DELIVERED: 4,
    CANCELLED: 0,
    RETURNED: 0,
  };
  const rank = stageRank[row.status];

  const firstLabel =
    row.status === DbOrderStatus.PENDING
      ? row.paymentMethod === DbPaymentMethod.ONLINE &&
        row.paymentStatus === DbPaymentStatus.PENDING
        ? 'Order Created (Awaiting Payment)'
        : row.paymentStatus === DbPaymentStatus.FAILED
          ? 'Payment Failed'
          : 'Order Received (Pending Confirmation)'
      : 'Order Confirmed';

  const shippedLabel = row.courier
    ? `Shipped via ${row.courier}${row.trackingId ? ` (${row.trackingId})` : ''}`
    : 'Dispatched via Courier Partner';

  return [
    {
      status: 'confirmed',
      label: firstLabel,
      timestamp: rank >= 1 ? updatedLabel : createdLabel,
      completed: rank >= 1,
    },
    {
      status: 'packed',
      label: 'Quality Checked & Packed',
      timestamp: rank >= 2 ? updatedLabel : 'Pending',
      completed: rank >= 2,
    },
    {
      status: 'shipped',
      label: shippedLabel,
      timestamp: rank >= 3 ? updatedLabel : 'Pending',
      completed: rank >= 3,
    },
    {
      status: 'out_for_delivery',
      label: 'Out for Delivery',
      timestamp: rank >= 4 ? updatedLabel : 'Pending',
      completed: rank >= 3,
    },
    {
      status: 'delivered',
      label: 'Delivered',
      timestamp: rank >= 4 ? updatedLabel : 'Pending',
      completed: rank >= 4,
    },
  ];
}

export function mapDbOrderToOrder(row: OrderWithRelations): Order {
  const addr = (
    row.shippingAddr && typeof row.shippingAddr === 'object'
      ? row.shippingAddr
      : {}
  ) as Record<string, unknown>;

  const eta = new Date(row.createdAt);
  eta.setDate(eta.getDate() + 5);

  const paymentMethod: PaymentMethodId =
    row.paymentMethod === DbPaymentMethod.COD ? 'cod' : 'razorpay';

  return {
    id: row.id,
    orderNumber: row.orderNumber,
    createdAt: row.createdAt.toISOString(),
    items: row.items.map((item) => ({
      id: item.id,
      productId: item.variant?.productId || item.id,
      slug: item.variant?.product?.slug || '',
      title: item.title,
      image: resolveImageUrl(item.image, '/images/products/placeholder.jpg'),
      price: Number(item.price),
      color: item.color || 'Standard',
      colorHex: 'var(--color-foreground)',
      size: item.size || 'Free Size',
      quantity: item.quantity,
      maxStock: item.quantity,
    })),
    shippingAddress: {
      fullName: String(addr.name || row.customer?.name || 'Customer'),
      phone: String(addr.phone || row.phone),
      email: row.email || '',
      pincode: String(addr.pincode || ''),
      addressLine1: String(addr.line1 || ''),
      addressLine2: addr.line2 ? String(addr.line2) : undefined,
      city: String(addr.city || ''),
      state: String(addr.state || ''),
    },
    shippingMethod: Number(row.shippingFee) >= 150 ? 'express' : 'standard',
    paymentMethod,
    paymentStatus: row.paymentStatus,
    dbStatus: row.status,
    trackingId: row.trackingId || undefined,
    courier: row.courier || undefined,
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    shippingFee: Number(row.shippingFee),
    total: Number(row.total),
    couponCode: row.coupon?.code ?? undefined,
    status: mapDbStatusToStoreStatus(row.status),
    estimatedDelivery: eta.toISOString().split('T')[0],
    timeline: buildTimeline(row),
  };
}

export async function getOrders(): Promise<Order[]> {
  try {
    const rows = await prisma.order.findMany({
      include: ORDER_INCLUDE,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return rows.map(mapDbOrderToOrder);
  } catch (err) {
    console.warn(
      '[orders] Failed to load orders from database:',
      err instanceof Error ? err.message : err
    );
    return [];
  }
}

export async function getOrderByIdOrNumber(
  idOrNumber: string
): Promise<Order | null> {
  const normalized = idOrNumber.trim();
  if (!normalized) return null;

  try {
    const row = await prisma.order.findFirst({
      where: {
        OR: [
          { id: normalized },
          { orderNumber: normalized },
          { orderNumber: normalized.toUpperCase() },
        ],
      },
      include: ORDER_INCLUDE,
    });

    return row ? mapDbOrderToOrder(row) : null;
  } catch (err) {
    console.warn(
      '[orders] Failed to look up order:',
      err instanceof Error ? err.message : err
    );
    return null;
  }
}

export async function markOrderPaid(
  orderId: string,
  razorpayPaymentId: string,
  expectedAmountPaise?: number
): Promise<{ order: Order; alreadyPaid: boolean }> {
  const updated = await prisma.$transaction(
    async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id: orderId },
        include: ORDER_INCLUDE,
      });

      if (!existing) {
        throw new Error('Order not found.');
      }

      if (expectedAmountPaise !== undefined) {
        const orderAmountPaise = Math.round(Number(existing.total) * 100);
        if (orderAmountPaise !== expectedAmountPaise) {
          throw new Error('Payment amount mismatch.');
        }
      }

      if (existing.paymentStatus === DbPaymentStatus.PAID) {
        return { row: existing, alreadyPaid: true };
      }

      // Atomically claim the transition to PAID so concurrent webhook + /verify calls cannot double-deduct stock
      const claim = await tx.order.updateMany({
        where: {
          id: existing.id,
          paymentStatus: { not: DbPaymentStatus.PAID },
        },
        data: {
          paymentStatus: DbPaymentStatus.PAID,
          paymentRef: razorpayPaymentId,
        },
      });
      if (claim.count === 0) {
        const latest = await tx.order.findUnique({
          where: { id: existing.id },
          include: ORDER_INCLUDE,
        });
        return { row: latest ?? existing, alreadyPaid: true };
      }

      let nextStatus = existing.status;
      let nextNote = existing.note;

      if (existing.status === DbOrderStatus.PENDING) {
        const qtyByVariant = new Map<string, number>();
        for (const item of existing.items) {
          if (!item.variantId || item.quantity <= 0) continue;
          qtyByVariant.set(
            item.variantId,
            (qtyByVariant.get(item.variantId) ?? 0) + item.quantity
          );
        }

        const variantIds = Array.from(qtyByVariant.keys());
        const variants = variantIds.length
          ? await tx.productVariant.findMany({
              where: { id: { in: variantIds } },
              select: { id: true, stock: true },
            })
          : [];
        const stockMap = new Map(variants.map((v) => [v.id, v.stock]));

        const allInStock = Array.from(qtyByVariant.entries()).every(
          ([variantId, qty]) => (stockMap.get(variantId) ?? 0) >= qty
        );

        if (allInStock) {
          let deductedAll = true;
          for (const [variantId, qty] of qtyByVariant.entries()) {
            const res = await tx.productVariant.updateMany({
              where: {
                id: variantId,
                stock: { gte: qty },
              },
              data: {
                stock: { decrement: qty },
              },
            });
            if (res.count === 0) {
              deductedAll = false;
              break;
            }
          }

          if (deductedAll) {
            nextStatus = DbOrderStatus.CONFIRMED;
          } else {
            throw new Error('STOCK_RACE_RETRY');
          }
        } else {
          const noteLine =
            'Payment captured via Razorpay; insufficient stock for auto-confirmation.';
          nextNote = existing.note ? `${existing.note}\n${noteLine}` : noteLine;
        }
      }

      const row = await tx.order.update({
        where: { id: existing.id },
        data: {
          status: nextStatus,
          ...(nextNote !== existing.note ? { note: nextNote } : {}),
        },
        include: ORDER_INCLUDE,
      });

      return { row, alreadyPaid: false };
    },
    { maxWait: 10000, timeout: 30000 }
  ).catch(async (err) => {
    if (err instanceof Error && err.message === 'STOCK_RACE_RETRY') {
      const row = await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: DbPaymentStatus.PAID,
          paymentRef: razorpayPaymentId,
          note: 'Payment captured via Razorpay; insufficient stock for auto-confirmation.',
        },
        include: ORDER_INCLUDE,
      });
      return { row, alreadyPaid: false };
    }
    throw err;
  });

  const mappedOrder = mapDbOrderToOrder(updated.row);
  if (!updated.alreadyPaid) {
    void sendOrderCreatedEmails(mappedOrder);
  }

  return {
    order: mappedOrder,
    alreadyPaid: updated.alreadyPaid,
  };
}

export async function markOrderPaymentFailed(
  orderId: string,
  paymentId?: string | null
): Promise<{ skipped: boolean }> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.order.findUnique({
      where: { id: orderId },
      select: { id: true, paymentStatus: true, paymentRef: true },
    });

    if (!existing) {
      return { skipped: true };
    }

    if (
      existing.paymentStatus === DbPaymentStatus.PAID ||
      existing.paymentStatus === DbPaymentStatus.REFUNDED ||
      existing.paymentStatus === DbPaymentStatus.FAILED
    ) {
      return { skipped: true };
    }

    await tx.order.update({
      where: { id: existing.id },
      data: {
        paymentStatus: DbPaymentStatus.FAILED,
        ...(paymentId && !existing.paymentRef ? { paymentRef: paymentId } : {}),
      },
    });

    return { skipped: false };
  });
}
