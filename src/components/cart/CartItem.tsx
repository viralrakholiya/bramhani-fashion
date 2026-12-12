'use client';

import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { ImageBox } from '@/components/ui/ImageBox';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { formatPrice } from '@/lib/format';
import type { CartItem as CartItemType } from '@/types';

export interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  onNavigate?: () => void;
}

export function CartItem({
  item,
  onUpdateQuantity,
  onRemove,
  onNavigate,
}: CartItemProps) {
  const siteConfig = useSiteConfig();
  return (
    <div className="flex gap-4 py-4">
      <Link
        href={`/products/${item.slug}`}
        onClick={onNavigate}
        className="w-20 shrink-0"
      >
        <ImageBox
          src={item.image}
          alt={item.title}
          sizes="80px"
          className="aspect-[3/4] w-20 rounded-theme bg-surface"
          imageClassName="object-top"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between min-w-0">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/products/${item.slug}`}
              onClick={onNavigate}
              className="line-clamp-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              {item.title}
            </Link>
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              aria-label={`Remove ${item.title}`}
              className="shrink-0 p-1 text-muted-foreground hover:text-danger transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {item.color} · Size {item.size}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="inline-flex h-8 items-center rounded-btn border border-border">
            <button
              type="button"
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              aria-label="Decrease quantity"
              className="flex h-full w-8 items-center justify-center text-foreground hover:bg-muted"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-7 text-center text-xs font-medium">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              disabled={item.quantity >= (item.maxStock || 10)}
              aria-label="Increase quantity"
              className="flex h-full w-8 items-center justify-center text-foreground hover:bg-muted disabled:opacity-40"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <div className="text-right">
            <p className="text-sm font-medium text-foreground">
              {formatPrice(item.price * item.quantity, siteConfig.currency)}
            </p>
            {item.compareAtPrice && item.compareAtPrice > item.price && (
              <p className="text-[11px] text-muted-foreground line-through">
                {formatPrice(
                  item.compareAtPrice * item.quantity,
                  siteConfig.currency
                )}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
