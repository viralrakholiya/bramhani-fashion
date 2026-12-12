'use client';

import { Banknote, CreditCard, Smartphone } from 'lucide-react';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { PaymentMethodId } from '@/types';

export interface PaymentMethodProps {
  value: PaymentMethodId;
  onChange: (method: PaymentMethodId) => void;
}

const METHODS: {
  id: PaymentMethodId;
  title: string;
  subtitle: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'upi',
    title: 'UPI (GPay, PhonePe, Paytm)',
    subtitle: 'Instant payment via UPI ID or QR via Razorpay',
    Icon: Smartphone,
  },
  {
    id: 'razorpay',
    title: 'Cards, NetBanking & Wallets (Razorpay)',
    subtitle: 'Credit/debit cards, netbanking & wallets via Razorpay',
    Icon: CreditCard,
  },
  {
    id: 'cod',
    title: 'Cash on Delivery (COD)',
    subtitle: 'Pay at your doorstep when your order arrives',
    Icon: Banknote,
  },
];

export function PaymentMethod({ value, onChange }: PaymentMethodProps) {
  const siteConfig = useSiteConfig();

  const onlineAllowed =
    siteConfig.payments.onlineEnabled &&
    siteConfig.payments.provider === 'razorpay';
  const upiAllowed = onlineAllowed && siteConfig.payments.upiEnabled;
  const codAllowed =
    siteConfig.payments.codEnabled && siteConfig.shipping.codEnabled !== false;

  const availableMethods = METHODS.filter((m) => {
    if (m.id === 'upi') return upiAllowed;
    if (m.id === 'razorpay') return onlineAllowed;
    if (m.id === 'cod') return codAllowed;
    return false;
  });

  if (availableMethods.length === 0) {
    return (
      <div className="rounded-theme border border-danger/40 bg-danger/5 p-4 text-sm text-danger">
        No payment methods are currently enabled. Please contact support.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {availableMethods.map(({ id, title, subtitle, Icon }) => {
        const active = value === id;
        const codSubtitle =
          id === 'cod'
            ? siteConfig.shipping.codFee > 0
              ? `Pay at your doorstep (+${formatPrice(siteConfig.shipping.codFee, siteConfig.currency)} COD fee)`
              : `Pay at your doorstep (${formatPrice(0, siteConfig.currency)} extra fee)`
            : subtitle;

        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-pressed={active}
            className={cn(
              'flex w-full items-start gap-3.5 rounded-theme border p-4 text-left transition-colors',
              active
                ? 'border-primary bg-primary/5'
                : 'border-border bg-background hover:border-foreground'
            )}
          >
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-primary">
              <Icon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {codSubtitle}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
