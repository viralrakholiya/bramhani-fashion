'use client';

import { useSyncExternalStore } from 'react';
import { useWishlistStore } from '@/store/wishlist';
import { useUIStore } from '@/store/ui';

const emptySubscribe = () => () => {};

export function useWishlist() {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const store = useWishlistStore();
  const addToast = useUIStore((s) => s.addToast);

  const productIds = hydrated ? store.productIds : [];
  const recentlyViewedIds = hydrated ? store.recentlyViewedIds : [];

  const isWishlisted = (productId: string) => productIds.includes(productId);

  const toggleWishlist = (productId: string, productTitle?: string) => {
    const added = store.toggleItem(productId);
    addToast({
      title: added ? 'Saved to wishlist' : 'Removed from wishlist',
      description: productTitle,
      variant: 'default',
    });
    return added;
  };

  return {
    hydrated,
    productIds,
    recentlyViewedIds,
    count: productIds.length,
    isWishlisted,
    toggleWishlist,
    removeItem: store.removeItem,
    clearWishlist: store.clearWishlist,
    addRecentlyViewed: store.addRecentlyViewed,
  };
}
