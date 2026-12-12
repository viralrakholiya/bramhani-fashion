'use client';

import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ShippingMethodId } from '@/types';

export interface ShippingMethodProps {
  value: ShippingMethodId;
  onChange: (method: ShippingMethodId) => void;
  qualifiesForFreeStandard: boolean;
}

export function ShippingMethod({
  value,
  onChange,
  qualifiesForFreeStandard,
}: ShippingMethodProps) {
  const siteConfig = useSiteConfig();
  const options: {
    id: ShippingMethodId;
    title: string;
    eta: string;
    fee: number;
  }[] = [
    {
      id: 'standard',
      title: 'Standard Insured Delivery',
      eta: `Delivered in ${siteConfig.shipping.defaultEstimatedDays || '4–6 business days'}`,
      fee: qualifiesForFreeStandard ? 0 : siteConfig.shipping.standardFee,
    },
    {
      id: 'express',
      title: 'Express Priority Delivery',
      eta: 'Delivered in 1–2 business days',
      fee: siteConfig.shipping.expressFee,
    },
  ];

  return (
    <div className="space-y-3">
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            aria-pressed={active}
            className={cn(
              'flex w-full items-center justify-between rounded-theme border p-4 text-left transition-colors',
              active
                ? 'border-primary bg-primary/5'
                : 'border-border bg-background hover:border-foreground'
            )}
          >
            <div>
              <p className="text-sm font-medium text-foreground">{opt.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{opt.eta}</p>
            </div>
            <span className="text-sm font-semibold text-foreground">
              {opt.fee === 0
                ? 'FREE'
                : formatPrice(opt.fee, siteConfig.currency)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
