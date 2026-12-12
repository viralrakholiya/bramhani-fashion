'use client';

import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { ImageBox } from '@/components/ui/ImageBox';
import { Skeleton } from '@/components/ui/Skeleton';
import { AddressForm } from '@/components/checkout/AddressForm';
import { ShippingMethod } from '@/components/checkout/ShippingMethod';
import { PaymentMethod } from '@/components/checkout/PaymentMethod';
import { CouponInput } from '@/components/cart/CouponInput';
import { OrderSummary } from '@/components/cart/OrderSummary';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { useCart } from '@/hooks/useCart';
import { formatPrice } from '@/lib/format';
import { addressSchema, type AddressFormValues } from '@/lib/validators';
import { useUIStore } from '@/store/ui';
import type { Order, PaymentMethodId, ShippingMethodId } from '@/types';

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureResponse {
  error?: {
    description?: string;
  };
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  config?: Record<string, unknown>;
  handler: (response: RazorpaySuccessResponse) => void | Promise<void>;
  modal?: {
    ondismiss?: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: 'payment.failed',
    callback: (response: RazorpayFailureResponse) => void
  ) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), {
        once: true,
      });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const siteConfig = useSiteConfig();
  const router = useRouter();
  const addToast = useUIStore((s) => s.addToast);
  const {
    hydrated,
    items,
    coupon,
    subtotal,
    discount,
    applyCoupon,
    removeCoupon,
    clearCart,
  } = useCart();

  const enabledPaymentMethods = useMemo<PaymentMethodId[]>(() => {
    const onlineAllowed =
      siteConfig.payments.onlineEnabled &&
      siteConfig.payments.provider === 'razorpay';
    const upiAllowed = onlineAllowed && siteConfig.payments.upiEnabled;
    const codAllowed =
      siteConfig.payments.codEnabled &&
      siteConfig.shipping.codEnabled !== false;

    const list: PaymentMethodId[] = [];
    if (upiAllowed) list.push('upi');
    if (onlineAllowed) list.push('razorpay');
    if (codAllowed) list.push('cod');
    return list;
  }, [siteConfig.payments, siteConfig.shipping.codEnabled]);

  const [shippingMethod, setShippingMethod] =
    useState<ShippingMethodId>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>(
    () => enabledPaymentMethods[0] ?? 'cod'
  );
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const submittingRef = useRef(false);

  const effectivePaymentMethod = enabledPaymentMethods.includes(paymentMethod)
    ? paymentMethod
    : enabledPaymentMethods[0];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
  });

  const afterDiscount = Math.max(0, subtotal - discount);
  const qualifiesForFreeStandard =
    afterDiscount >= siteConfig.shipping.freeThreshold;
  const baseShippingFee =
    shippingMethod === 'express'
      ? siteConfig.shipping.expressFee
      : qualifiesForFreeStandard
        ? 0
        : siteConfig.shipping.standardFee;
  const codSurcharge =
    effectivePaymentMethod === 'cod' ? Math.max(0, siteConfig.shipping.codFee) : 0;
  const shippingFee = baseShippingFee + codSurcharge;
  const total = afterDiscount + shippingFee;

  const onSubmit = async (address: AddressFormValues) => {
    if (!effectivePaymentMethod) {
      submittingRef.current = false;
      addToast({
        title: 'Payment unavailable',
        description: 'No payment methods are currently enabled.',
        variant: 'error',
      });
      return;
    }

    setIsPlacingOrder(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address,
          items,
          shippingMethod,
          paymentMethod: effectivePaymentMethod,
          couponCode: coupon?.code,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.order) {
        throw new Error(data.error || 'Checkout failed');
      }

      const createdOrder: Order = data.order;

      if (!data.razorpay) {
        clearCart();
        router.push(`/order-success/${createdOrder.id}`);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay Checkout. Please try again.');
      }

      const rzp = new window.Razorpay({
        key: data.razorpay.keyId,
        amount: data.razorpay.amount,
        currency: data.razorpay.currency,
        name: siteConfig.brand.name,
        description: `Order ${createdOrder.orderNumber}`,
        order_id: data.razorpay.orderId,
        prefill: {
          name: address.fullName,
          email: address.email,
          contact: address.phone,
        },
        ...(effectivePaymentMethod === 'upi'
          ? {
              config: {
                display: {
                  blocks: {
                    upi: {
                      name: 'Pay via UPI',
                      instruments: [{ method: 'upi' }],
                    },
                  },
                  sequence: ['block.upi', 'block.card', 'block.netbanking'],
                  preferences: { show_default_blocks: true },
                },
              },
            }
          : {}),
        handler: async (response) => {
          try {
            const verifyRes = await fetch('/api/payments/razorpay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: createdOrder.id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.ok) {
              throw new Error(
                verifyData.error || 'Payment verification failed.'
              );
            }

            clearCart();
            router.push(`/order-success/${createdOrder.id}`);
          } catch (err) {
            submittingRef.current = false;
            setIsPlacingOrder(false);
            addToast({
              title: 'Payment verification failed',
              description:
                err instanceof Error
                  ? err.message
                  : 'Could not verify your payment.',
              variant: 'error',
            });
          }
        },
        modal: {
          ondismiss: () => {
            submittingRef.current = false;
            setIsPlacingOrder(false);
            addToast({
              title: 'Payment cancelled',
              description: 'Your order was not charged. You can retry anytime.',
            });
          },
        },
      });

      rzp.on('payment.failed', (failure) => {
        submittingRef.current = false;
        setIsPlacingOrder(false);
        addToast({
          title: 'Payment failed',
          description:
            failure?.error?.description ||
            'Your payment could not be completed. Please try again.',
          variant: 'error',
        });
      });

      rzp.open();
    } catch (err) {
      submittingRef.current = false;
      setIsPlacingOrder(false);
      addToast({
        title: 'Unable to place order',
        description:
          err instanceof Error ? err.message : 'Please check your details.',
        variant: 'error',
      });
    }
  };

  if (!hydrated) {
    return (
      <Container className="pb-16">
        <Breadcrumb
          items={[{ label: 'Bag', href: '/cart' }, { label: 'Checkout' }]}
        />
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <Skeleton className="h-56 w-full rounded-theme" />
            <Skeleton className="h-36 w-full rounded-theme" />
          </div>
          <div className="lg:col-span-5">
            <Skeleton className="h-80 w-full rounded-theme" />
          </div>
        </div>
      </Container>
    );
  }

  if (items.length === 0) {
    return (
      <Container className="py-20 text-center">
        <h1 className="font-heading text-3xl text-foreground">
          Your shopping bag is empty
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Add items to your bag before proceeding to checkout.
        </p>
        <Link href="/collections/all" className="mt-6 inline-block">
          <Button variant="primary">Explore Store</Button>
        </Link>
      </Container>
    );
  }

  return (
    <Container className="pb-16">
      <Breadcrumb
        items={[{ label: 'Bag', href: '/cart' }, { label: 'Checkout' }]}
      />

      <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <h1 className="font-heading text-3xl sm:text-4xl font-normal text-foreground">
          Secure Checkout
        </h1>
        <p className="text-xs text-muted-foreground">
          Checking out as Guest ·{' '}
          <Link href="/account/login" className="text-primary hover:underline">
            Sign in for saved addresses
          </Link>
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (submittingRef.current || isPlacingOrder) return;
          submittingRef.current = true;
          void handleSubmit(onSubmit, () => {
            submittingRef.current = false;
          })(e);
        }}
        className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10"
      >
        {/* Left Steps */}
        <div className="lg:col-span-7 space-y-10">
          <section className="space-y-4">
            <h2 className="font-heading text-xl text-foreground">
              1. Delivery Address
            </h2>
            <AddressForm
              register={register}
              errors={errors}
              watch={watch}
              setValue={setValue}
            />
          </section>

          <section className="space-y-4 border-t border-border pt-8">
            <h2 className="font-heading text-xl text-foreground">
              2. Shipping Method
            </h2>
            <ShippingMethod
              value={shippingMethod}
              onChange={setShippingMethod}
              qualifiesForFreeStandard={qualifiesForFreeStandard}
            />
          </section>

          <section className="space-y-4 border-t border-border pt-8">
            <h2 className="font-heading text-xl text-foreground">
              3. Payment Method
            </h2>
            <PaymentMethod
              value={effectivePaymentMethod ?? 'cod'}
              onChange={setPaymentMethod}
            />
          </section>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-theme border border-border bg-surface p-6 space-y-5">
            <h2 className="font-heading text-xl text-foreground">
              Order Summary ({items.length})
            </h2>

            <div className="max-h-64 space-y-3 overflow-y-auto pr-1 divide-y divide-border">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3 pt-3 first:pt-0">
                  <ImageBox
                    src={item.image}
                    alt={item.title}
                    sizes="48px"
                    className="h-16 w-12 shrink-0 rounded-theme bg-background"
                    imageClassName="object-top"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-xs font-medium text-foreground">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {item.color} · {item.size} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-xs font-medium text-foreground">
                    {formatPrice(
                      item.price * item.quantity,
                      siteConfig.currency
                    )}
                  </p>
                </div>
              ))}
            </div>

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

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={!effectivePaymentMethod}
              isLoading={isPlacingOrder}
            >
              <Lock className="h-4 w-4" />
              <span>
                {effectivePaymentMethod === 'cod'
                  ? `Place Order · ${formatPrice(total, siteConfig.currency)}`
                  : `Pay Securely · ${formatPrice(total, siteConfig.currency)}`}
              </span>
            </Button>
          </div>
        </div>
      </form>
    </Container>
  );
}
