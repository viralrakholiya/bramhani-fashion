'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'error';
}

interface UIState {
  isCartOpen: boolean;
  isMobileMenuOpen: boolean;
  isSearchOpen: boolean;
  isAnnouncementVisible: boolean;
  deliveryPincode: string;
  toasts: ToastItem[];
  openCart: () => void;
  closeCart: () => void;
  openMobileMenu: () => void;
  closeMobileMenu: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  dismissAnnouncement: () => void;
  setDeliveryPincode: (pincode: string) => void;
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  removeToast: (id: string) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      isCartOpen: false,
      isMobileMenuOpen: false,
      isSearchOpen: false,
      isAnnouncementVisible: true,
      deliveryPincode: '',
      toasts: [],
      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      openMobileMenu: () => set({ isMobileMenuOpen: true }),
      closeMobileMenu: () => set({ isMobileMenuOpen: false }),
      openSearch: () => set({ isSearchOpen: true }),
      closeSearch: () => set({ isSearchOpen: false }),
      dismissAnnouncement: () => set({ isAnnouncementVisible: false }),
      setDeliveryPincode: (pincode) => set({ deliveryPincode: pincode }),
      addToast: (toast) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        set({ toasts: [...get().toasts, { ...toast, id }] });
        setTimeout(() => {
          get().removeToast(id);
        }, 3500);
      },
      removeToast: (id) =>
        set({ toasts: get().toasts.filter((t) => t.id !== id) }),
    }),
    {
      name: 'storefront-ui-storage',
      partialize: (state) => ({
        deliveryPincode: state.deliveryPincode,
        isAnnouncementVisible: state.isAnnouncementVisible,
      }),
    }
  )
);
