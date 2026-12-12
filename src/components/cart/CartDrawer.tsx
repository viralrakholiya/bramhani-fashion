'use client';

import Link from 'next/link';
import { ShoppingBag, Truck } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { CartItem } from '@/components/cart/CartItem';
import { CouponInput } from '@/components/cart/CouponInput';
import { OrderSummary } from '@/components/cart/OrderSummary';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { useCart } from '@/hooks/useCart';
import { formatPrice } from '@/lib/format';
import { useUIStore } from '@/store/ui';

export function CartDrawer() {
  const siteConfig = useSiteConfig();
  const isOpen = useUIStore((s) => s.isCartOpen);
  const close = useUIStore((s) => s.closeCart);
  const {
    items,
    coupon,
    itemCount,
    subtotal,
    discount,
    shippingFee,
    freeShippingRemaining,
    total,
    removeItem,
    updateQuantity,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const progressPct = Math.min(
    100,
    Math.round(
      ((siteConfig.shipping.freeThreshold - freeShippingRemaining) /
        siteConfig.shipping.freeThreshold) *
        100
    )
  );

  return (
    <Drawer
      isOpen={isOpen}
      onClose={close}
      position="right"
      title={`Shopping Bag (${itemCount})`}
    >
      {items.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface text-muted-foreground">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h3 className="mt-4 font-heading text-xl text-foreground">
            Your bag is empty
          </h3>
          <p className="mt-2 max-w-xs text-sm text-muted-foreground">
            Explore our latest arrivals and curated collections to find
            something you love.
          </p>
          <Link href="/collections/all" onClick={close} className="mt-6">
            <Button variant="primary">Explore Collections</Button>
          </Link>
        </div>
      ) : (
        <div className="flex h-full flex-col">
          {/* Free shipping progress */}
          <div className="border-b border-border bg-surface px-5 py-3 space-y-2">
            <div className="flex items-center gap-2 text-xs text-foreground">
              <Truck className="h-3.5 w-3.5 text-primary shrink-0" />
              {freeShippingRemaining > 0 ? (
                <span>
                  Add{' '}
                  <strong>
                    {formatPrice(freeShippingRemaining, siteConfig.currency)}
                  </strong>{' '}
                  more for <strong>FREE shipping</strong>
                </span>
              ) : (
                <span className="font-medium text-success">
                  You unlocked complimentary Express Shipping!
                </span>
              )}
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Items */}
          <div className="flex-1 overflow-y-auto px-5 divide-y divide-border">
            {items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
                onNavigate={close}
              />
            ))}
          </div>

          {/* Footer Summary */}
          <div className="border-t border-border bg-surface p-5 space-y-4">
            <CouponInput
              coupon={coupon}
              onApply={applyCoupon}
              onRemove={removeCoupon}
            />
            <OrderSummary
              subtotal={subtotal}
              discount={discount}
              shippingFee={shippingFee}
              total={total}
              coupon={coupon}
            />
            <div className="grid grid-cols-2 gap-2.5">
              <Link href="/cart" onClick={close}>
                <Button variant="secondary" fullWidth>
                  View Bag
                </Button>
              </Link>
              <Link href="/checkout" onClick={close}>
                <Button variant="primary" fullWidth>
                  Checkout
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </Drawer>
  );
}
