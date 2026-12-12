'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WishlistState {
  productIds: string[];
  recentlyViewedIds: string[];
  toggleItem: (productId: string) => boolean;
  removeItem: (productId: string) => void;
  clearWishlist: () => void;
  addRecentlyViewed: (productId: string) => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      recentlyViewedIds: [],
      toggleItem: (productId) => {
        const exists = get().productIds.includes(productId);
        if (exists) {
          set({
            productIds: get().productIds.filter((id) => id !== productId),
          });
          return false;
        }
        set({ productIds: [productId, ...get().productIds] });
        return true;
      },
      removeItem: (productId) => {
        set({
          productIds: get().productIds.filter((id) => id !== productId),
        });
      },
      clearWishlist: () => set({ productIds: [] }),
      addRecentlyViewed: (productId) => {
        const filtered = get().recentlyViewedIds.filter(
          (id) => id !== productId
        );
        set({
          recentlyViewedIds: [productId, ...filtered].slice(0, 10),
        });
      },
    }),
    {
      name: 'storefront-wishlist-storage',
    }
  )
);
