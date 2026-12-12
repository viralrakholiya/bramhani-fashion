import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertCircle, CheckCircle2, Clock, Package } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/ui/Button';
import { formatDate, formatPrice } from '@/lib/format';
import { getSiteConfig } from '@/config/site';
import { getOrderByIdOrNumber } from '@/services/orders';

export const dynamic = 'force-dynamic';

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [order, currentSite] = await Promise.all([
    getOrderByIdOrNumber(id),
    getSiteConfig(),
  ]);

  if (!order) {
    notFound();
  }

  const isCod = order.paymentMethod === 'cod';
  const isPaid = order.paymentStatus === 'PAID';
  const isFailed = order.paymentStatus === 'FAILED';

  const statusBadge = isFailed
    ? {
        label: 'Payment Failed',
        heading: 'We could not confirm your payment',
        description:
          'Your order was saved, but the online payment did not go through.',
        Icon: AlertCircle,
        tone: 'bg-danger/10 text-danger',
        textTone: 'text-danger',
      }
    : !isCod && !isPaid
      ? {
          label: 'Payment Pending',
          heading: 'Awaiting payment confirmation',
          description:
            'Your order is recorded and will be confirmed as soon as payment completes.',
          Icon: Clock,
          tone: 'bg-accent/15 text-accent',
          textTone: 'text-accent',
        }
      : {
          label: isPaid ? 'Order Confirmed · Paid' : 'Order Received',
          heading: 'Thank you for shopping with us!',
          description:
            'We have received your order and will begin preparing it shortly.',
          Icon: CheckCircle2,
          tone: 'bg-success/10 text-success',
          textTone: 'text-success',
        };

  const StatusIcon = statusBadge.Icon;

  return (
    <Container size="narrow" className="py-16">
      <div className="rounded-theme border border-border bg-surface p-8 sm:p-12 text-center space-y-4">
        <div
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${statusBadge.tone}`}
        >
          <StatusIcon className="h-7 w-7" />
        </div>
        <p
          className={`text-xs font-semibold uppercase tracking-[0.2em] ${statusBadge.textTone}`}
        >
          {statusBadge.label}
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl text-foreground">
          {statusBadge.heading}
        </h1>
        <p className="mx-auto max-w-md text-sm text-muted-foreground">
          {statusBadge.description}
        </p>

        <div className="mt-6 rounded-theme border border-border bg-background p-6 text-left space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Order Number
              </p>
              <p className="font-semibold text-foreground">
                {order.orderNumber}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Estimated Delivery
              </p>
              <p className="font-medium text-foreground">
                {formatDate(order.estimatedDelivery, currentSite.currency.locale)}
              </p>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between">
                <span className="text-muted-foreground">
                  {item.title} ({item.size}) × {item.quantity}
                </span>
                <span className="font-medium text-foreground">
                  {formatPrice(item.price * item.quantity, currentSite.currency)}
                </span>
              </div>
            ))}
            {order.discount > 0 && (
              <div className="flex justify-between text-xs text-success">
                <span>
                  Discount{order.couponCode ? ` (${order.couponCode})` : ''}
                </span>
                <span>−{formatPrice(order.discount, currentSite.currency)}</span>
              </div>
            )}
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Shipping</span>
              <span>
                {order.shippingFee === 0
                  ? 'FREE'
                  : formatPrice(order.shippingFee, currentSite.currency)}
              </span>
            </div>
            <div className="flex justify-between border-t border-border pt-2 font-semibold text-foreground">
              <span>{isPaid ? 'Total Paid' : 'Order Total'}</span>
              <span>{formatPrice(order.total, currentSite.currency)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              Shipping to:{' '}
              <strong className="text-foreground">
                {order.shippingAddress.fullName}
              </strong>
              , {order.shippingAddress.addressLine1},{' '}
              {order.shippingAddress.city} – {order.shippingAddress.pincode}
            </span>
            <span className="uppercase tracking-wider">
              {isCod ? 'Cash on Delivery' : `Online · ${order.paymentStatus}`}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <Link href={`/track-order?order=${encodeURIComponent(order.orderNumber)}`}>
            <Button variant="secondary">
              <Package className="h-4 w-4" />
              <span>Track Order</span>
            </Button>
          </Link>
          <Link href="/collections/all">
            <Button variant="primary">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    </Container>
  );
}
