'use client';

import type { SortOption } from '@/types';

export interface SortDropdownProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'bestselling', label: 'Best Selling' },
  { value: 'newest', label: 'Newest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
];

export function SortDropdown({ value, onChange }: SortDropdownProps) {
  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="collection-sort"
        className="hidden sm:inline text-xs font-medium uppercase tracking-wider text-muted-foreground"
      >
        Sort by
      </label>
      <select
        id="collection-sort"
        value={value}
        onChange={(e) => onChange(e.target.value as SortOption)}
        className="h-9 rounded-btn border border-border bg-background px-3 text-xs font-medium uppercase tracking-wider text-foreground focus:border-primary focus:outline-none"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
