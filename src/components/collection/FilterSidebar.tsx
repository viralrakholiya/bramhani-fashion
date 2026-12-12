'use client';

import { useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/format';
import type { AvailableFilterFacet } from '@/services/products';

export interface FilterState {
  color: string[];
  category: string[];
  fabric: string[];
  occasion: string[];
  pattern: string[];
  size: string[];
  style: string[];
  sleeveLength: string[];
  neck: string[];
  availability: string[];
  discount: string[];
  minPrice?: number;
  maxPrice?: number;
}

export interface FilterSidebarProps {
  facets: AvailableFilterFacet[];
  selected: FilterState;
  onToggleOption: (key: keyof FilterState, value: string) => void;
  onPriceChange: (min?: number, max?: number) => void;
  onClearAll: () => void;
}

export function FilterSidebar({
  facets,
  selected,
  onToggleOption,
  onPriceChange,
  onClearAll,
}: FilterSidebarProps) {
  const [openKeys, setOpenKeys] = useState<string[]>(() =>
    facets.slice(0, 5).map((f) => f.key)
  );

  const toggleGroup = (key: string) => {
    setOpenKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  return (
    <aside aria-label="Product filters" className="w-full space-y-1">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground">
          Filters
        </span>
        <button
          type="button"
          onClick={onClearAll}
          className="text-xs font-medium text-primary hover:underline"
        >
          Clear All
        </button>
      </div>

      <div className="divide-y divide-border">
        {facets.map((facet) => {
          const isOpen = openKeys.includes(facet.key);
          const activeValues =
            facet.key !== 'price'
              ? (selected[facet.key as keyof FilterState] as string[]) || []
              : [];

          return (
            <div key={facet.key} className="py-3.5">
              <button
                type="button"
                onClick={() => toggleGroup(facet.key)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between text-left text-xs font-semibold uppercase tracking-[0.14em] text-foreground hover:text-primary"
              >
                <span>
                  {facet.label}
                  {activeValues.length > 0 && (
                    <span className="ml-1.5 text-primary">
                      ({activeValues.length})
                    </span>
                  )}
                </span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-muted-foreground transition-transform',
                    isOpen && 'rotate-180 text-primary'
                  )}
                />
              </button>

              {isOpen && (
                <div className="mt-3">
                  {facet.type === 'swatch' ? (
                    <div className="flex flex-wrap gap-2.5">
                      {facet.options.map((opt) => {
                        const isChecked = activeValues.includes(opt.value);
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              onToggleOption(
                                facet.key as keyof FilterState,
                                opt.value
                              )
                            }
                            title={`${opt.label} (${opt.count})`}
                            aria-pressed={isChecked}
                            className={cn(
                              'group relative flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors',
                              isChecked
                                ? 'border-primary bg-primary/5 text-primary font-medium'
                                : 'border-border bg-background text-foreground hover:border-foreground'
                            )}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-border/70 shrink-0"
                              style={{
                                backgroundColor:
                                  opt.hex || 'var(--color-primary)',
                              }}
                            />
                            <span className="truncate max-w-[90px]">
                              {opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : facet.type === 'range' && facet.priceBounds ? (
                    <PriceRangeControl
                      bounds={facet.priceBounds}
                      minPrice={selected.minPrice}
                      maxPrice={selected.maxPrice}
                      onChange={onPriceChange}
                    />
                  ) : (
                    <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                      {facet.options.map((opt) => {
                        const isChecked = activeValues.includes(opt.value);
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              onToggleOption(
                                facet.key as keyof FilterState,
                                opt.value
                              )
                            }
                            aria-pressed={isChecked}
                            className="flex w-full items-center justify-between text-left text-sm text-foreground/85 hover:text-primary"
                          >
                            <span className="flex items-center gap-2.5">
                              <span
                                className={cn(
                                  'flex h-4 w-4 items-center justify-center rounded-theme border transition-colors',
                                  isChecked
                                    ? 'border-primary bg-primary text-primary-foreground'
                                    : 'border-border bg-background'
                                )}
                              >
                                {isChecked && <Check className="h-3 w-3" />}
                              </span>
                              <span>{opt.label}</span>
                            </span>
                            <span className="text-xs text-muted-foreground">
                              ({opt.count})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}

function PriceRangeControl({
  bounds,
  minPrice,
  maxPrice,
  onChange,
}: {
  bounds: { min: number; max: number };
  minPrice?: number;
  maxPrice?: number;
  onChange: (min?: number, max?: number) => void;
}) {
  const siteConfig = useSiteConfig();
  const currentMin = Math.max(bounds.min, minPrice ?? bounds.min);
  const currentMax = Math.min(bounds.max, maxPrice ?? bounds.max);
  const span = Math.max(1, bounds.max - bounds.min);
  const leftPercent = ((currentMin - bounds.min) / span) * 100;
  const rightPercent = 100 - ((currentMax - bounds.min) / span) * 100;

  return (
    <div className="space-y-3 pt-1">
      <div className="flex items-center justify-between text-xs font-medium text-foreground">
        <span>{formatPrice(currentMin, siteConfig.currency)}</span>
        <span>{formatPrice(currentMax, siteConfig.currency)}</span>
      </div>

      {/* Single unified dual-thumb price range track */}
      <div className="relative flex h-6 items-center">
        <div className="relative h-1.5 w-full rounded-full bg-border">
          <div
            className="absolute top-0 bottom-0 rounded-full bg-primary"
            style={{
              left: `${leftPercent}%`,
              right: `${rightPercent}%`,
            }}
          />
        </div>

        <input
          type="range"
          aria-label="Minimum price"
          min={bounds.min}
          max={bounds.max}
          step={100}
          value={currentMin}
          onChange={(e) => {
            const val = Math.min(Number(e.target.value), currentMax - 100);
            onChange(Math.max(bounds.min, val), currentMax);
          }}
          className="dual-range-input absolute inset-0 w-full"
        />
        <input
          type="range"
          aria-label="Maximum price"
          min={bounds.min}
          max={bounds.max}
          step={100}
          value={currentMax}
          onChange={(e) => {
            const val = Math.max(Number(e.target.value), currentMin + 100);
            onChange(currentMin, Math.min(bounds.max, val));
          }}
          className="dual-range-input absolute inset-0 w-full"
        />
      </div>
    </div>
  );
}
