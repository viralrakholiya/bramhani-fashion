'use client';

import { Button } from '@/components/ui/Button';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { formatPrice } from '@/lib/format';

export interface StickyAddToCartProps {
  title: string;
  price: number;
  selectedSize: string;
  inStock: boolean;
  onAddToCart: () => void;
}

export function StickyAddToCart({
  title,
  price,
  selectedSize,
  inStock,
  onAddToCart,
}: StickyAddToCartProps) {
  const siteConfig = useSiteConfig();
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-4 py-3 shadow-editorial backdrop-blur-md lg:hidden">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-foreground">
            {title}
          </p>
          <p className="text-xs font-semibold text-primary">
            {formatPrice(price, siteConfig.currency)}{' '}
            {selectedSize ? `· Size ${selectedSize}` : ''}
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          disabled={!inStock}
          onClick={onAddToCart}
          className="shrink-0"
        >
          {inStock ? 'Add to Bag' : 'Out of Stock'}
        </Button>
      </div>
    </div>
  );
}
