'use client';

import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { formatPrice } from '@/lib/format';
import { cn, getDiscountPercent } from '@/lib/utils';

export interface PriceProps {
  price: number;
  compareAtPrice?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Price({
  price,
  compareAtPrice,
  size = 'md',
  className,
}: PriceProps) {
  const siteConfig = useSiteConfig();
  const discount = getDiscountPercent(price, compareAtPrice);

  return (
    <div className={cn('flex flex-wrap items-baseline gap-2', className)}>
      <span
        className={cn(
          'font-medium text-foreground',
          size === 'sm' && 'text-sm',
          size === 'md' && 'text-base',
          size === 'lg' && 'text-2xl'
        )}
      >
        {formatPrice(price, siteConfig.currency)}
      </span>
      {compareAtPrice && compareAtPrice > price && (
        <>
          <span
            className={cn(
              'text-muted-foreground line-through',
              size === 'lg' ? 'text-base' : 'text-xs'
            )}
          >
            {formatPrice(compareAtPrice, siteConfig.currency)}
          </span>
          {discount > 0 && (
            <span
              className={cn(
                'font-semibold text-sale',
                size === 'lg' ? 'text-xs uppercase tracking-wider' : 'text-[11px]'
              )}
            >
              {discount}% OFF
            </span>
          )}
        </>
      )}
    </div>
  );
}
