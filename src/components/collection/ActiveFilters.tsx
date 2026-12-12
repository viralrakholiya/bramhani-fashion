'use client';

import { X } from 'lucide-react';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { formatPrice } from '@/lib/format';
import type { FilterState } from '@/components/collection/FilterSidebar';

export interface ActiveFiltersProps {
  selected: FilterState;
  onRemoveOption: (key: keyof FilterState, value: string) => void;
  onResetPrice: () => void;
  onClearAll: () => void;
}

const ARRAY_KEYS: (keyof Omit<FilterState, 'minPrice' | 'maxPrice'>)[] = [
  'category',
  'color',
  'fabric',
  'occasion',
  'pattern',
  'size',
  'style',
  'sleeveLength',
  'neck',
  'availability',
  'discount',
];

export function ActiveFilters({
  selected,
  onRemoveOption,
  onResetPrice,
  onClearAll,
}: ActiveFiltersProps) {
  const siteConfig = useSiteConfig();
  const chips: { key: keyof FilterState; value: string; label: string }[] = [];

  for (const key of ARRAY_KEYS) {
    for (const val of selected[key]) {
      chips.push({ key, value: val, label: val });
    }
  }

  const hasPrice =
    typeof selected.minPrice === 'number' ||
    typeof selected.maxPrice === 'number';

  if (chips.length === 0 && !hasPrice) return null;

  return (
    <div className="mb-5 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={`${chip.key}-${chip.value}`}
          type="button"
          onClick={() => onRemoveOption(chip.key, chip.value)}
          className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/5 px-3 py-1 text-xs font-medium text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
        >
          <span>{chip.label}</span>
          <X className="h-3 w-3" />
        </button>
      ))}

      {hasPrice && (
        <button
          type="button"
          onClick={onResetPrice}
          className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/5 px-3 py-1 text-xs font-medium text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
        >
          <span>
            {formatPrice(selected.minPrice ?? 0, siteConfig.currency)} –{' '}
            {formatPrice(selected.maxPrice ?? 15000, siteConfig.currency)}
          </span>
          <X className="h-3 w-3" />
        </button>
      )}

      <button
        type="button"
        onClick={onClearAll}
        className="ml-1 text-xs font-medium uppercase tracking-wider text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        Clear All
      </button>
    </div>
  );
}
