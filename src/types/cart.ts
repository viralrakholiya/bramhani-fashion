export interface CartItem {
  id: string;
  productId: string;
  slug: string;
  title: string;
  image: string;
  price: number;
  compareAtPrice?: number;
  color: string;
  colorHex: string;
  size: string;
  quantity: number;
  maxStock: number;
}

export interface AppliedCoupon {
  code: string;
  discountType: 'percent' | 'flat';
  value: number;
  maxDiscount?: number;
  minOrder?: number;
  description: string;
}
