import type { CartItem } from './cart';

export interface Address {
  id?: string;
  fullName: string;
  phone: string;
  email: string;
  pincode: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  landmark?: string;
  isDefault?: boolean;
}

export type ShippingMethodId = 'standard' | 'express';

export type PaymentMethodId = 'upi' | 'razorpay' | 'cod';

export type OrderStatus =
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered';

export interface OrderTimelineStep {
  status: OrderStatus;
  label: string;
  timestamp: string;
  completed: boolean;
}

export type PaymentStatusType = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  items: CartItem[];
  shippingAddress: Address;
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  paymentStatus?: PaymentStatusType;
  dbStatus?: string;
  trackingId?: string;
  courier?: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  couponCode?: string;
  status: OrderStatus;
  estimatedDelivery: string;
  timeline: OrderTimelineStep[];
}
