'use client';

import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import {
  FilterSidebar,
  type FilterState,
} from '@/components/collection/FilterSidebar';
import type { AvailableFilterFacet } from '@/services/products';

export interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  facets: AvailableFilterFacet[];
  selected: FilterState;
  onToggleOption: (key: keyof FilterState, value: string) => void;
  onPriceChange: (min?: number, max?: number) => void;
  onClearAll: () => void;
  resultCount: number;
}

export function FilterDrawer({
  isOpen,
  onClose,
  facets,
  selected,
  onToggleOption,
  onPriceChange,
  onClearAll,
  resultCount,
}: FilterDrawerProps) {
  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      position="bottom"
      title="Refine & Filter"
    >
      <div className="p-5 pb-24">
        <FilterSidebar
          facets={facets}
          selected={selected}
          onToggleOption={onToggleOption}
          onPriceChange={onPriceChange}
          onClearAll={onClearAll}
        />
      </div>
      <div className="sticky bottom-0 flex items-center gap-3 border-t border-border bg-background px-5 py-3.5">
        <Button
          variant="secondary"
          fullWidth
          onClick={() => {
            onClearAll();
            onClose();
          }}
        >
          Clear
        </Button>
        <Button variant="primary" fullWidth onClick={onClose}>
          Apply ({resultCount})
        </Button>
      </div>
    </Drawer>
  );
}
