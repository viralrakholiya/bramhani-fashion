'use client';

import { useSyncExternalStore } from 'react';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { useCartStore } from '@/store/cart';
import { useUIStore } from '@/store/ui';
import type { CartItem } from '@/types';

const emptySubscribe = () => () => {};

export function useCart() {
  const siteConfig = useSiteConfig();
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const store = useCartStore();
  const openCart = useUIStore((s) => s.openCart);
  const addToast = useUIStore((s) => s.addToast);

  const items = hydrated ? store.items : [];
  const coupon = hydrated ? store.coupon : null;

  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  let discount = 0;
  if (
    coupon &&
    subtotal > 0 &&
    (coupon.minOrder === undefined || subtotal >= coupon.minOrder)
  ) {
    if (coupon.discountType === 'percent') {
      discount = Math.round((subtotal * coupon.value) / 100);
      if (coupon.maxDiscount !== undefined) {
        discount = Math.min(discount, coupon.maxDiscount);
      }
    } else {
      discount = Math.min(coupon.value, subtotal);
    }
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const freeShippingRemaining = Math.max(
    0,
    siteConfig.shipping.freeThreshold - afterDiscount
  );
  const shippingFee =
    afterDiscount === 0 || afterDiscount >= siteConfig.shipping.freeThreshold
      ? 0
      : siteConfig.shipping.standardFee;

  const total = afterDiscount + shippingFee;

  const addToCart = (
    item: Omit<CartItem, 'id'>,
    options?: { openDrawer?: boolean }
  ) => {
    store.addItem(item);
    addToast({
      title: 'Added to bag',
      description: `${item.title} (${item.size})`,
      variant: 'success',
    });
    if (options?.openDrawer !== false) {
      openCart();
    }
  };

  const applyCoupon = (code: string) => store.applyCoupon(code, subtotal);

  return {
    hydrated,
    items,
    coupon,
    itemCount,
    subtotal,
    discount,
    shippingFee,
    freeShippingRemaining,
    total,
    lastAddedAt: store.lastAddedAt,
    addToCart,
    removeItem: store.removeItem,
    updateQuantity: store.updateQuantity,
    clearCart: store.clearCart,
    applyCoupon,
    removeCoupon: store.removeCoupon,
  };
}
