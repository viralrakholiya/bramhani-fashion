'use client';

import { useState } from 'react';
import { CheckCircle2, Circle, PackageSearch } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { formatDate, formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Order } from '@/types';

export interface TrackOrderClientProps {
  initialQuery?: string;
  initialOrder?: Order | null;
}

export function TrackOrderClient({
  initialQuery = '',
  initialOrder = null,
}: TrackOrderClientProps) {
  const siteConfig = useSiteConfig();
  const [orderQuery, setOrderQuery] = useState(initialQuery);
  const [matchedOrder, setMatchedOrder] = useState<Order | null>(initialOrder);
  const [notFoundError, setNotFoundError] = useState(() =>
    initialQuery && !initialOrder
      ? `No order found for "${initialQuery}". Please check your order number.`
      : ''
  );
  const [isLoading, setIsLoading] = useState(false);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = orderQuery.trim();
    if (!q || isLoading) return;

    setIsLoading(true);
    setNotFoundError('');
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(q)}`);
      if (!res.ok) {
        setMatchedOrder(null);
        setNotFoundError(
          `No order found for "${q}". Please check your order number.`
        );
        return;
      }
      const data = await res.json();
      if (data.order) {
        setMatchedOrder(data.order);
      } else {
        setMatchedOrder(null);
        setNotFoundError(`No order found for "${q}".`);
      }
    } catch {
      setMatchedOrder(null);
      setNotFoundError('Unable to look up order right now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container size="narrow" className="pb-16">
      <Breadcrumb items={[{ label: 'Track Order' }]} />

      <div className="mt-4 space-y-2 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
          Order Status
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-normal text-foreground">
          Track Your Shipment
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter your order number (e.g. <strong>ORD-261203-XXXX</strong>) to
          check live progress.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="mx-auto mt-8 flex max-w-lg flex-col sm:flex-row gap-3"
      >
        <div className="flex-1">
          <Input
            placeholder="Order Number (e.g. ORD-261203-XXXX)"
            value={orderQuery}
            onChange={(e) => setOrderQuery(e.target.value)}
            leftIcon={<PackageSearch className="h-4 w-4" />}
          />
        </div>
        <Button type="submit" variant="primary" isLoading={isLoading}>
          Track
        </Button>
      </form>

      {notFoundError && (
        <p className="mt-4 text-center text-sm text-danger">{notFoundError}</p>
      )}

      {matchedOrder && (
        <div className="mt-10 rounded-theme border border-border bg-surface p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Order {matchedOrder.orderNumber} ·{' '}
                {matchedOrder.paymentMethod === 'cod'
                  ? 'COD'
                  : `Online (${matchedOrder.paymentStatus || 'PENDING'})`}
              </p>
              <p className="mt-0.5 text-sm font-medium text-foreground">
                Estimated Delivery:{' '}
                {formatDate(
                  matchedOrder.estimatedDelivery,
                  siteConfig.currency.locale
                )}
              </p>
              {matchedOrder.courier && matchedOrder.trackingId && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {matchedOrder.courier} · Tracking ID: {matchedOrder.trackingId}
                </p>
              )}
            </div>
            <p className="text-base font-semibold text-primary">
              {formatPrice(matchedOrder.total, siteConfig.currency)}
            </p>
          </div>

          <ol className="space-y-5">
            {matchedOrder.timeline.map((step, i) => (
              <li key={step.status + i} className="flex items-start gap-3.5">
                {step.completed ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                ) : (
                  <Circle className="mt-0.5 h-5 w-5 shrink-0 text-border" />
                )}
                <div className="flex-1">
                  <p
                    className={cn(
                      'text-sm font-medium',
                      step.completed
                        ? 'text-foreground'
                        : 'text-muted-foreground'
                    )}
                  >
                    {step.label}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {step.timestamp}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </Container>
  );
}
