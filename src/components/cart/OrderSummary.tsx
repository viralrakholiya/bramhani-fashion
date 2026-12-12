'use client';

import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { formatPrice } from '@/lib/format';
import type { AppliedCoupon } from '@/types';

export interface OrderSummaryProps {
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  coupon: AppliedCoupon | null;
}

export function OrderSummary({
  subtotal,
  discount,
  shippingFee,
  total,
  coupon,
}: OrderSummaryProps) {
  const siteConfig = useSiteConfig();
  return (
    <div className="space-y-3 text-sm">
      <div className="flex justify-between text-muted-foreground">
        <span>Subtotal</span>
        <span className="font-medium text-foreground">
          {formatPrice(subtotal, siteConfig.currency)}
        </span>
      </div>

      {discount > 0 && (
        <div className="flex justify-between text-success">
          <span>Discount {coupon ? `(${coupon.code})` : ''}</span>
          <span>−{formatPrice(discount, siteConfig.currency)}</span>
        </div>
      )}

      <div className="flex justify-between text-muted-foreground">
        <span>Shipping</span>
        <span className="font-medium text-foreground">
          {shippingFee === 0
            ? 'FREE'
            : formatPrice(shippingFee, siteConfig.currency)}
        </span>
      </div>

      <div className="flex justify-between border-t border-border pt-3 text-base font-semibold text-foreground">
        <span>Total</span>
        <span>{formatPrice(total, siteConfig.currency)}</span>
      </div>

      <p className="text-[11px] text-muted-foreground">
        Inclusive of all applicable taxes.
      </p>
    </div>
  );
}
