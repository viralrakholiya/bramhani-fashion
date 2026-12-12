import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Prisma,
} from '@prisma/client';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { addressSchema } from '@/lib/validators';
import { validateAndCalculateCoupon } from '@/lib/coupons';
import {
  createRazorpayOrder,
  getRazorpayCredentials,
} from '@/lib/razorpay';
import { mapDbOrderToOrder } from '@/services/orders';
import { sendOrderCreatedEmails } from '@/lib/email/send';
import {
  checkRateLimit,
  getClientIp,
  rateLimitResponse,
} from '@/lib/rate-limit';
import { siteConfig } from '@/config/site-defaults';
import type {
  PaymentSettings,
  ShippingSettings,
  SiteSettings,
} from '@/../docs/admin-reference/settings';

const checkoutItemSchema = z.object({
  productId: z.string().min(1),
  color: z.string().optional().default(''),
  size: z.string().optional().default(''),
  quantity: z.coerce.number().int().min(1).max(50),
});

function generateOrderNumber(): string {
  const d = new Date();
  const y = String(d.getFullYear()).slice(-2);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `ORD-${y}${m}${day}-${rand}`;
}

function norm(val: string | null | undefined): string {
  return (val ?? '').trim().toLowerCase();
}

const checkoutBodySchema = z.object({
  shippingMethod: z.enum(['standard', 'express']).default('standard'),
  paymentMethod: z.enum(['cod', 'upi', 'razorpay']).default('upi'),
  couponCode: z.string().trim().max(40).nullable().optional(),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`checkout:${ip}`, {
    limit: 10,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.allowed) {
    return rateLimitResponse(rl.retryAfterSeconds);
  }

  try {
    const body = await request.json();

    const parsedAddress = addressSchema.safeParse(body?.address);
    if (!parsedAddress.success) {
      return NextResponse.json(
        {
          error: 'Invalid address fields',
          issues: parsedAddress.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const parsedItems = z
      .array(checkoutItemSchema)
      .min(1)
      .max(50)
      .safeParse(body?.items);
    if (!parsedItems.success) {
      return NextResponse.json(
        { error: 'Cart is empty or contains invalid items.' },
        { status: 400 }
      );
    }

    const parsedMeta = checkoutBodySchema.safeParse({
      shippingMethod: body?.shippingMethod,
      paymentMethod: body?.paymentMethod,
      couponCode: body?.couponCode,
    });
    if (!parsedMeta.success) {
      return NextResponse.json(
        { error: 'Invalid shipping or payment method.' },
        { status: 400 }
      );
    }

    const shippingMethod = parsedMeta.data.shippingMethod;
    const requestedPaymentMethod = parsedMeta.data.paymentMethod;

    const settingsRows = await prisma.setting.findMany({
      where: { key: { in: ['payments', 'shipping', 'site'] } },
      select: { key: true, value: true },
    });
    const settingsMap = new Map(settingsRows.map((r) => [r.key, r.value]));

    const rawPayments = settingsMap.get('payments') as
      | Partial<PaymentSettings>
      | undefined;
    const rawShipping = settingsMap.get('shipping') as
      | Partial<ShippingSettings>
      | undefined;
    const rawSite = settingsMap.get('site') as Partial<SiteSettings> | undefined;

    const codEnabled =
      (rawPayments?.codEnabled ?? siteConfig.payments.codEnabled) &&
      (rawShipping?.codEnabled ?? siteConfig.shipping.codEnabled ?? true);
    const onlineEnabled =
      rawPayments?.onlineEnabled ?? siteConfig.payments.onlineEnabled;
    const upiEnabled =
      rawPayments?.upiEnabled ?? siteConfig.payments.upiEnabled;
    const paymentProvider =
      rawPayments?.provider ?? siteConfig.payments.provider;

    const isCod = requestedPaymentMethod === 'cod';
    if (isCod && !codEnabled) {
      return NextResponse.json(
        { error: 'Cash on Delivery is currently disabled.' },
        { status: 400 }
      );
    }

    if (!isCod) {
      if (!onlineEnabled) {
        return NextResponse.json(
          { error: 'Online payments are currently disabled.' },
          { status: 400 }
        );
      }
      if (requestedPaymentMethod === 'upi' && !upiEnabled) {
        return NextResponse.json(
          { error: 'UPI payment option is currently disabled.' },
          { status: 400 }
        );
      }
      if (paymentProvider !== 'razorpay') {
        return NextResponse.json(
          { error: `Payment provider "${paymentProvider}" is not supported.` },
          { status: 400 }
        );
      }
      getRazorpayCredentials();
    }

    const freeThreshold =
      typeof rawShipping?.freeThreshold === 'number'
        ? rawShipping.freeThreshold
        : siteConfig.shipping.freeThreshold;
    const standardFee =
      typeof rawShipping?.standardFee === 'number'
        ? rawShipping.standardFee
        : siteConfig.shipping.standardFee;
    const expressFee =
      typeof rawShipping?.expressFee === 'number'
        ? rawShipping.expressFee
        : siteConfig.shipping.expressFee;
    const codFee =
      typeof rawShipping?.codFee === 'number'
        ? rawShipping.codFee
        : siteConfig.shipping.codFee;

    const currencyCode = rawSite?.currency?.code?.trim() || siteConfig.currency.code;
    const currencyLocale =
      rawSite?.currency?.locale?.trim() || siteConfig.currency.locale;
    const couponCode =
      typeof body?.couponCode === 'string' && body.couponCode.trim()
        ? body.couponCode.trim().toUpperCase()
        : null;

    const createdOrder = await prisma.$transaction(
      async (tx) => {
        const productIds = Array.from(
          new Set(parsedItems.data.map((item) => item.productId))
        );

        const dbProducts = await tx.product.findMany({
          where: {
            id: { in: productIds },
            isActive: true,
          },
          include: {
            variants: true,
            images: {
              orderBy: { sortOrder: 'asc' },
              take: 1,
            },
          },
        });

        const productMap = new Map(dbProducts.map((p) => [p.id, p]));

        const requestedQtyByVariant = new Map<string, number>();
        const orderItemsData: Array<{
          variantId: string | null;
          title: string;
          image: string | null;
          size: string | null;
          color: string | null;
          price: Prisma.Decimal;
          quantity: number;
        }> = [];

        let subtotal = 0;

        for (const item of parsedItems.data) {
          const product = productMap.get(item.productId);
          if (!product) {
            throw new Error('One or more items in your bag are no longer available.');
          }

          if (product.variants.length === 0) {
            throw new Error(`"${product.title}" is currently out of stock.`);
          }

          const reqColor = norm(item.color);
          const reqSize = norm(item.size);

          const matchedVariant =
            product.variants.find((v) => {
              const vColor = norm(v.color) || 'standard';
              const vSize = norm(v.size) || 'free size';
              const colorOk = !reqColor || vColor === reqColor;
              const sizeOk = !reqSize || vSize === reqSize;
              return colorOk && sizeOk;
            }) ??
            (product.variants.length === 1 ? product.variants[0] : undefined);

          if (!matchedVariant) {
            throw new Error(
              `Selected variant for "${product.title}" (${item.color || 'Default'} / ${item.size || 'Free Size'}) is unavailable.`
            );
          }

          const cumulativeQty =
            (requestedQtyByVariant.get(matchedVariant.id) ?? 0) + item.quantity;
          if (matchedVariant.stock < cumulativeQty) {
            const label = [matchedVariant.size, matchedVariant.color]
              .filter(Boolean)
              .join(' / ');
            throw new Error(
              `Insufficient stock for "${product.title}"${label ? ` (${label})` : ''}.`
            );
          }
          requestedQtyByVariant.set(matchedVariant.id, cumulativeQty);

          const unitPrice = Number(matchedVariant.price ?? product.price);
          subtotal += unitPrice * item.quantity;

          orderItemsData.push({
            variantId: matchedVariant.id,
            title: product.title,
            image: product.images[0]?.url ?? null,
            size: matchedVariant.size,
            color: matchedVariant.color,
            price: new Prisma.Decimal(unitPrice.toFixed(2)),
            quantity: item.quantity,
          });
        }

        let couponId: string | null = null;
        let discount = 0;

        if (couponCode) {
          const couponRes = await validateAndCalculateCoupon(
            tx,
            couponCode,
            subtotal,
            { code: currencyCode, locale: currencyLocale }
          );
          couponId = couponRes.couponId;
          discount = couponRes.discount;

          // Atomic conditional increment prevents exceeding usageLimit under concurrency
          const claimedCoupon = await tx.coupon.updateMany({
            where: {
              id: couponId,
              isActive: true,
              ...(couponRes.usageLimit !== null
                ? { usedCount: { lt: couponRes.usageLimit } }
                : {}),
            },
            data: { usedCount: { increment: 1 } },
          });
          if (claimedCoupon.count === 0) {
            throw new Error(`Coupon "${couponCode}" has reached its usage limit.`);
          }
        }

        const afterDiscount = Math.max(0, subtotal - discount);
        const baseShippingFee =
          shippingMethod === 'express'
            ? expressFee
            : afterDiscount >= freeThreshold
              ? 0
              : standardFee;
        const shippingFee = baseShippingFee + (isCod ? Math.max(0, codFee) : 0);
        const total = Math.max(0, afterDiscount + shippingFee);

        if (!isCod && Math.round(total * 100) <= 0) {
          throw new Error(
            'Online payment requires a positive payable amount. Please select Cash on Delivery or adjust your bag.'
          );
        }

        // For COD, deduct stock atomically inside checkout and mark CONFIRMED so concurrent orders cannot oversell
        if (isCod) {
          for (const [variantId, qty] of requestedQtyByVariant.entries()) {
            const decremented = await tx.productVariant.updateMany({
              where: {
                id: variantId,
                stock: { gte: qty },
              },
              data: {
                stock: { decrement: qty },
              },
            });
            if (decremented.count === 0) {
              throw new Error(
                'Insufficient stock for one or more items in your bag. Please review quantities.'
              );
            }
          }
        }

        const addr = parsedAddress.data;
        const cleanPhone = addr.phone.trim();
        const cleanEmail = addr.email.trim().toLowerCase();

        let customer = await tx.customer.findFirst({
          where: {
            OR: [{ phone: cleanPhone }, { email: cleanEmail }],
          },
          select: { id: true },
        });

        if (!customer) {
          customer = await tx.customer.create({
            data: {
              name: addr.fullName.trim(),
              phone: cleanPhone,
              email: cleanEmail,
              addresses: {
                create: {
                  name: addr.fullName.trim(),
                  phone: cleanPhone,
                  line1: addr.addressLine1.trim(),
                  line2: addr.addressLine2?.trim() || null,
                  city: addr.city.trim(),
                  state: addr.state.trim(),
                  pincode: addr.pincode.trim(),
                  isDefault: true,
                },
              },
            },
            select: { id: true },
          });
        }

        const shippingAddrJson = {
          name: addr.fullName.trim(),
          phone: cleanPhone,
          line1: addr.addressLine1.trim(),
          line2: addr.addressLine2?.trim() || '',
          city: addr.city.trim(),
          state: addr.state.trim(),
          pincode: addr.pincode.trim(),
        };

        // COD orders reserve stock atomically and start CONFIRMED; ONLINE orders start PENDING until payment verifies
        return tx.order.create({
          data: {
            orderNumber: generateOrderNumber(),
            customerId: customer.id,
            email: cleanEmail,
            phone: cleanPhone,
            shippingAddr: shippingAddrJson as Prisma.InputJsonValue,
            subtotal: new Prisma.Decimal(subtotal.toFixed(2)),
            discount: new Prisma.Decimal(discount.toFixed(2)),
            shippingFee: new Prisma.Decimal(shippingFee.toFixed(2)),
            total: new Prisma.Decimal(total.toFixed(2)),
            couponId,
            status: isCod ? OrderStatus.CONFIRMED : OrderStatus.PENDING,
            paymentStatus: PaymentStatus.PENDING,
            paymentMethod: isCod ? PaymentMethod.COD : PaymentMethod.ONLINE,
            items: {
              create: orderItemsData,
            },
          },
          include: {
            customer: { select: { name: true } },
            coupon: { select: { code: true } },
            items: {
              include: {
                variant: {
                  select: {
                    productId: true,
                    product: { select: { slug: true } },
                  },
                },
              },
            },
          },
        });
      },
      { maxWait: 10000, timeout: 30000 }
    );

    if (isCod) {
      const mappedOrder = mapDbOrderToOrder(createdOrder);
      void sendOrderCreatedEmails(mappedOrder);
      return NextResponse.json({ order: mappedOrder }, { status: 201 });
    }

    const totalPaise = Math.round(Number(createdOrder.total) * 100);
    if (totalPaise <= 0) {
      return NextResponse.json(
        { error: 'Online payment requires a positive payable amount.' },
        { status: 400 }
      );
    }

    try {
      const { keyId } = getRazorpayCredentials();
      const rzpOrder = await createRazorpayOrder({
        amountPaise: totalPaise,
        currency: currencyCode,
        receipt: createdOrder.orderNumber,
        notes: {
          orderId: createdOrder.id,
          orderNumber: createdOrder.orderNumber,
        },
      });

      const updatedOrder = await prisma.order.update({
        where: { id: createdOrder.id },
        data: { paymentRef: rzpOrder.id },
        include: {
          customer: { select: { name: true } },
          coupon: { select: { code: true } },
          items: {
            include: {
              variant: {
                select: {
                  productId: true,
                  product: { select: { slug: true } },
                },
              },
            },
          },
        },
      });

      return NextResponse.json(
        {
          order: mapDbOrderToOrder(updatedOrder),
          razorpay: {
            keyId,
            orderId: rzpOrder.id,
            amount: rzpOrder.amount,
            currency: rzpOrder.currency,
          },
        },
        { status: 201 }
      );
    } catch (err) {
      await prisma.order
        .update({
          where: { id: createdOrder.id },
          data: { paymentStatus: PaymentStatus.FAILED },
        })
        .catch(() => {});

      const message =
        err instanceof Error
          ? err.message
          : 'Unable to initialize online payment.';
      return NextResponse.json({ error: message }, { status: 502 });
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to create order.';
    const isClientError =
      message.includes('stock') ||
      message.includes('Coupon') ||
      message.includes('Minimum order') ||
      message.includes('unavailable') ||
      message.includes('disabled') ||
      message.includes('positive payable');

    return NextResponse.json(
      { error: message },
      { status: isClientError ? 400 : 500 }
    );
  }
}
