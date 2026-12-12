'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Truck } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { CartItem } from '@/components/cart/CartItem';
import { CouponInput } from '@/components/cart/CouponInput';
import { OrderSummary } from '@/components/cart/OrderSummary';
import { ProductCard } from '@/components/product/ProductCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { useCart } from '@/hooks/useCart';
import { formatPrice } from '@/lib/format';
import type { Product } from '@/types';

export default function CartPage() {
  const siteConfig = useSiteConfig();
  const {
    hydrated,
    items,
    coupon,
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

  const [upsells, setUpsells] = useState<Product[]>([]);

  useEffect(() => {
    fetch('/api/search?q=')
      .then((r) => r.json())
      .then((data) => setUpsells((data.products || []).slice(0, 4)))
      .catch(() => {});
  }, []);

  const progressPct = Math.min(
    100,
    Math.round(
      ((siteConfig.shipping.freeThreshold - freeShippingRemaining) /
        siteConfig.shipping.freeThreshold) *
        100
    )
  );

  return (
    <Container className="pb-16">
      <Breadcrumb items={[{ label: 'Shopping Bag' }]} />

      <h1 className="mt-2 font-heading text-3xl sm:text-4xl font-normal text-foreground">
        Your Shopping Bag
      </h1>

      {!hydrated ? (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-4">
            <Skeleton className="h-16 w-full rounded-theme" />
            <Skeleton className="h-28 w-full rounded-theme" />
            <Skeleton className="h-28 w-full rounded-theme" />
          </div>
          <div className="lg:col-span-4">
            <Skeleton className="h-72 w-full rounded-theme" />
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-theme border border-border bg-surface py-16 px-6 text-center">
          <ShoppingBag className="h-10 w-10 text-muted-foreground" />
          <h2 className="mt-4 font-heading text-2xl text-foreground">
            Your bag is empty
          </h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            Explore our latest arrivals and curated collections to begin
            shopping.
          </p>
          <Link href="/collections/all" className="mt-6">
            <Button variant="primary" size="lg">
              Continue Shopping
            </Button>
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Bag Items */}
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-theme border border-border bg-surface p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs text-foreground">
                <Truck className="h-4 w-4 text-primary" />
                {freeShippingRemaining > 0 ? (
                  <span>
                    Add{' '}
                    <strong>
                      {formatPrice(freeShippingRemaining, siteConfig.currency)}
                    </strong>{' '}
                    more to unlock <strong>FREE Shipping</strong>
                  </span>
                ) : (
                  <span className="font-medium text-success">
                    Your order qualifies for complimentary Express Shipping!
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

            <div className="divide-y divide-border border-y border-border">
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeItem}
                />
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 rounded-theme border border-border bg-surface p-6 space-y-5">
              <h2 className="font-heading text-xl text-foreground">
                Order Summary
              </h2>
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
              <Link href="/checkout" className="block">
                <Button variant="primary" size="lg" fullWidth>
                  Proceed to Checkout
                </Button>
              </Link>
              <Link href="/collections/all" className="block text-center">
                <Button variant="link" size="sm">
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {upsells.length > 0 && (
        <section className="mt-16 border-t border-border pt-12">
          <h2 className="mb-6 font-heading text-2xl text-foreground">
            Pair With Your Look
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {upsells.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </Container>
  );
}
