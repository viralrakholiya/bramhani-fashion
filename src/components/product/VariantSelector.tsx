'use client';

import { Minus, Plus, Ruler } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ProductColorOption, ProductSizeOption } from '@/types';

export interface VariantSelectorProps {
  colors: ProductColorOption[];
  selectedColor: ProductColorOption;
  onSelectColor: (color: ProductColorOption) => void;
  sizes: ProductSizeOption[];
  selectedSize: string;
  onSelectSize: (size: string) => void;
  quantity: number;
  maxQuantity: number;
  onQuantityChange: (qty: number) => void;
  onOpenSizeChart: () => void;
  sizeError?: string;
}

export function VariantSelector({
  colors,
  selectedColor,
  onSelectColor,
  sizes,
  selectedSize,
  onSelectSize,
  quantity,
  maxQuantity,
  onQuantityChange,
  onOpenSizeChart,
  sizeError,
}: VariantSelectorProps) {
  return (
    <div className="space-y-6">
      {/* Color Selector */}
      {colors.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider">
            <span className="font-semibold text-foreground">
              Color:{' '}
              <span className="font-normal text-muted-foreground">
                {selectedColor.name}
              </span>
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            {colors.map((color) => {
              const active = color.name === selectedColor.name;
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => onSelectColor(color)}
                  aria-label={`Color ${color.name}`}
                  aria-pressed={active}
                  className={cn(
                    'flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-all',
                    active
                      ? 'border-primary bg-primary/5 text-foreground font-medium'
                      : 'border-border hover:border-foreground'
                  )}
                >
                  <span
                    className="h-4 w-4 rounded-full border border-border/80"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span>{color.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Size Selector */}
      {sizes.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Select Size
            </span>
            <button
              type="button"
              onClick={onOpenSizeChart}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
            >
              <Ruler className="h-3.5 w-3.5" />
              <span>Size Chart</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {sizes.map((size) => {
              const isSelected = selectedSize === size.label;
              return (
                <button
                  key={size.label}
                  type="button"
                  disabled={!size.inStock}
                  onClick={() => onSelectSize(size.label)}
                  aria-pressed={isSelected}
                  className={cn(
                    'min-w-[52px] h-11 px-4 rounded-btn border text-xs font-semibold uppercase tracking-wider transition-all',
                    isSelected
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background text-foreground hover:border-foreground',
                    !size.inStock &&
                      'cursor-not-allowed bg-muted/60 text-muted-foreground line-through opacity-50'
                  )}
                >
                  {size.label}
                </button>
              );
            })}
          </div>
          {sizeError && <p className="text-xs text-danger">{sizeError}</p>}
        </div>
      )}

      {/* Quantity */}
      <div className="space-y-2">
        <span className="block text-xs font-semibold uppercase tracking-wider text-foreground">
          Quantity
        </span>
        <div className="inline-flex h-11 items-center rounded-btn border border-border">
          <button
            type="button"
            onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
            className="flex h-full w-11 items-center justify-center text-foreground hover:bg-muted disabled:opacity-40"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-10 text-center text-sm font-medium">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() =>
              onQuantityChange(Math.min(maxQuantity || 10, quantity + 1))
            }
            disabled={quantity >= (maxQuantity || 10)}
            aria-label="Increase quantity"
            className="flex h-full w-11 items-center justify-center text-foreground hover:bg-muted disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
