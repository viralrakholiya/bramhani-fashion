import { DiscountType, type Prisma, type PrismaClient } from '@prisma/client';
import { formatPrice, type FormatCurrencyOptions } from '@/lib/format';
import type { AppliedCoupon } from '@/types';

type DbClient = Prisma.TransactionClient | PrismaClient;

export interface ValidatedCouponResult {
  couponId: string;
  usageLimit: number | null;
  discount: number;
  applied: AppliedCoupon;
}

export async function validateAndCalculateCoupon(
  db: DbClient,
  rawCode: string,
  subtotal: number,
  currency?: FormatCurrencyOptions
): Promise<ValidatedCouponResult> {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    throw new Error('Please enter a coupon code.');
  }

  const coupon = await db.coupon.findUnique({
    where: { code },
  });

  if (!coupon || !coupon.isActive) {
    throw new Error(`Coupon "${code}" is invalid or inactive.`);
  }

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) {
    throw new Error(`Coupon "${code}" is not active yet.`);
  }
  if (coupon.expiresAt && coupon.expiresAt < now) {
    throw new Error(`Coupon "${code}" has expired.`);
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    throw new Error(`Coupon "${code}" has reached its usage limit.`);
  }

  const minOrder = coupon.minOrder !== null ? Number(coupon.minOrder) : undefined;
  if (minOrder !== undefined && subtotal < minOrder) {
    throw new Error(
      `Minimum order of ${formatPrice(minOrder, currency)} required for "${code}".`
    );
  }

  const value = Number(coupon.value);
  const maxDiscount =
    coupon.maxDiscount !== null ? Number(coupon.maxDiscount) : undefined;

  let discount = 0;
  let description = '';

  if (coupon.type === DiscountType.PERCENT) {
    discount = (subtotal * value) / 100;
    if (maxDiscount !== undefined) {
      discount = Math.min(discount, maxDiscount);
    }
    discount = Math.min(subtotal, Math.round(discount * 100) / 100);
    description =
      maxDiscount !== undefined
        ? `${value}% off (up to ${formatPrice(maxDiscount, currency)})`
        : `${value}% off`;
  } else {
    discount = Math.min(subtotal, value);
    description = `Flat ${formatPrice(value, currency)} off`;
  }

  return {
    couponId: coupon.id,
    usageLimit: coupon.usageLimit,
    discount,
    applied: {
      code: coupon.code,
      discountType: coupon.type === DiscountType.PERCENT ? 'percent' : 'flat',
      value,
      ...(maxDiscount !== undefined ? { maxDiscount } : {}),
      ...(minOrder !== undefined ? { minOrder } : {}),
      description,
    },
  };
}
