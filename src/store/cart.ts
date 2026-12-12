'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppliedCoupon, CartItem } from '@/types';

interface CartState {
  items: CartItem[];
  coupon: AppliedCoupon | null;
  lastAddedAt: number;
  addItem: (item: Omit<CartItem, 'id'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (
    code: string,
    subtotal?: number
  ) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,
      lastAddedAt: 0,
      addItem: (item) => {
        const id = `${item.productId}__${item.color}__${item.size}`;
        const existing = get().items.find((entry) => entry.id === id);
        if (existing) {
          const nextQty = Math.min(
            existing.quantity + item.quantity,
            item.maxStock || 10
          );
          set({
            items: get().items.map((entry) =>
              entry.id === id ? { ...entry, quantity: nextQty } : entry
            ),
            lastAddedAt: Date.now(),
          });
        } else {
          set({
            items: [...get().items, { ...item, id }],
            lastAddedAt: Date.now(),
          });
        }
      },
      removeItem: (id) => {
        set({ items: get().items.filter((item) => item.id !== id) });
      },
      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }
        set({
          items: get().items.map((item) =>
            item.id === id
              ? { ...item, quantity: Math.min(quantity, item.maxStock || 10) }
              : item
          ),
        });
      },
      clearCart: () => set({ items: [], coupon: null }),
      applyCoupon: async (rawCode, subtotalArg) => {
        const code = rawCode.trim().toUpperCase();
        if (!code) {
          return { success: false, message: 'Please enter a coupon code.' };
        }

        const subtotal =
          subtotalArg ??
          get().items.reduce((acc, item) => acc + item.price * item.quantity, 0);

        try {
          const res = await fetch('/api/coupons/validate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, subtotal }),
          });
          const data = await res.json();
          if (!res.ok || !data.valid || !data.coupon) {
            return {
              success: false,
              message: data.error || 'Invalid coupon code.',
            };
          }

          const applied: AppliedCoupon = data.coupon;
          set({ coupon: applied });
          return {
            success: true,
            message: `Coupon ${applied.code} applied: ${applied.description}`,
          };
        } catch {
          return {
            success: false,
            message: 'Unable to validate coupon right now. Please try again.',
          };
        }
      },
      removeCoupon: () => set({ coupon: null }),
    }),
    {
      name: 'storefront-cart-storage',
    }
  )
);
