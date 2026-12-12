'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Columns2, Columns3, LayoutGrid, SlidersHorizontal } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { ImageBox } from '@/components/ui/ImageBox';
import {
  FilterSidebar,
  type FilterState,
} from '@/components/collection/FilterSidebar';
import { FilterDrawer } from '@/components/collection/FilterDrawer';
import { SortDropdown } from '@/components/collection/SortDropdown';
import { ActiveFilters } from '@/components/collection/ActiveFilters';
import { Pagination } from '@/components/collection/Pagination';
import { ProductGrid } from '@/components/collection/ProductGrid';
import { cn } from '@/lib/utils';
import type { AvailableFilterFacet } from '@/services/products';
import type { Collection, Product, SortOption } from '@/types';

export interface CollectionViewProps {
  collection: Collection;
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
  facets: AvailableFilterFacet[];
  initialFilters: FilterState;
  initialSort: SortOption;
}

export function CollectionView({
  collection,
  products,
  total,
  page,
  totalPages,
  facets,
  initialFilters,
  initialSort,
}: CollectionViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [gridCols, setGridCols] = useState<2 | 3 | 4>(3);

  const pushParams = (
    nextFilters: FilterState,
    nextSort: SortOption,
    nextPage = 1
  ) => {
    const sp = new URLSearchParams();
    const keys: (keyof Omit<FilterState, 'minPrice' | 'maxPrice'>)[] = [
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

    for (const k of keys) {
      for (const val of nextFilters[k]) {
        sp.append(k, val);
      }
    }

    if (typeof nextFilters.minPrice === 'number') {
      sp.set('minPrice', String(nextFilters.minPrice));
    }
    if (typeof nextFilters.maxPrice === 'number') {
      sp.set('maxPrice', String(nextFilters.maxPrice));
    }
    if (nextSort !== 'featured') {
      sp.set('sort', nextSort);
    }
    if (nextPage > 1) {
      sp.set('page', String(nextPage));
    }

    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleToggleOption = (key: keyof FilterState, value: string) => {
    if (key === 'minPrice' || key === 'maxPrice') return;
    const current = initialFilters[key];
    const nextArr = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    pushParams({ ...initialFilters, [key]: nextArr }, initialSort, 1);
  };

  const handlePriceChange = (min?: number, max?: number) => {
    pushParams(
      { ...initialFilters, minPrice: min, maxPrice: max },
      initialSort,
      1
    );
  };

  const handleClearAll = () => {
    pushParams(
      {
        color: [],
        category: [],
        fabric: [],
        occasion: [],
        pattern: [],
        size: [],
        style: [],
        sleeveLength: [],
        neck: [],
        availability: [],
        discount: [],
      },
      'featured',
      1
    );
  };

  const handleSortChange = (nextSort: SortOption) => {
    pushParams(initialFilters, nextSort, 1);
  };

  const handlePageChange = (nextPage: number) => {
    pushParams(initialFilters, initialSort, nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeCount =
    Object.entries(initialFilters).reduce((acc, [k, v]) => {
      if (k === 'minPrice' || k === 'maxPrice') {
        return acc + (typeof v === 'number' ? 0.5 : 0);
      }
      return acc + (Array.isArray(v) ? v.length : 0);
    }, 0) || 0;

  return (
    <div className="pb-16">
      {collection.bannerImage && (
        <ImageBox
          src={collection.bannerImage}
          alt={collection.title}
          priority
          sizes="100vw"
          className="h-52 sm:h-72 w-full bg-foreground"
          imageClassName="object-top"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/85 via-foreground/60 to-foreground/25" />
          <Container className="relative z-10 flex h-full items-center">
            <div className="max-w-xl text-background space-y-2">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">
                <span className="h-px w-5 bg-accent/80" />
                <span>Curated Collection</span>
              </p>
              <h1 className="font-heading text-3xl sm:text-5xl font-normal text-background">
                {collection.title}
              </h1>
              <p className="hidden sm:block max-w-md text-xs sm:text-sm text-background/85 line-clamp-2">
                {collection.description}
              </p>
            </div>
          </Container>
        </ImageBox>
      )}

      <Container>
        <Breadcrumb
          items={[
            { label: 'Collections', href: '/collections' },
            { label: collection.title },
          ]}
        />

        {!collection.bannerImage && (
          <div className="border-b border-border pb-6 pt-2">
            <h1 className="font-heading text-3xl sm:text-4xl font-normal text-foreground">
              {collection.title}
            </h1>
          </div>
        )}

        {/* Description with Read More */}
        <div className="py-4 border-b border-border">
          <p
            className={cn(
              'max-w-3xl text-sm leading-relaxed text-muted-foreground',
              !isDescExpanded && 'line-clamp-2 sm:line-clamp-none'
            )}
          >
            {collection.description}
          </p>
          {collection.description.length > 100 && (
            <button
              type="button"
              onClick={() => setIsDescExpanded((p) => !p)}
              className="mt-1 text-xs font-semibold text-primary hover:underline sm:hidden"
            >
              {isDescExpanded ? 'Read less' : 'Read more'}
            </button>
          )}
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsFilterDrawerOpen(true)}
              className="inline-flex h-9 items-center gap-2 rounded-btn border border-border px-3.5 text-xs font-semibold uppercase tracking-wider text-foreground hover:border-primary hover:text-primary lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>
                Filter {activeCount > 0 ? `(${Math.ceil(activeCount)})` : ''}
              </span>
            </button>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Showing <strong className="text-foreground">{products.length}</strong>{' '}
              of <strong className="text-foreground">{total}</strong> pieces
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-1 border border-border rounded-btn p-0.5">
              {(
                [
                  { cols: 2, Icon: Columns2, label: '2 columns' },
                  { cols: 3, Icon: Columns3, label: '3 columns' },
                  { cols: 4, Icon: LayoutGrid, label: '4 columns' },
                ] as const
              ).map(({ cols, Icon, label }) => (
                <button
                  key={cols}
                  type="button"
                  onClick={() => setGridCols(cols)}
                  aria-label={label}
                  className={cn(
                    'inline-flex h-7 w-7 items-center justify-center rounded-theme transition-colors',
                    gridCols === cols
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>

            <SortDropdown value={initialSort} onChange={handleSortChange} />
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="mt-2 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="hidden lg:block lg:col-span-3">
            <FilterSidebar
              facets={facets}
              selected={initialFilters}
              onToggleOption={handleToggleOption}
              onPriceChange={handlePriceChange}
              onClearAll={handleClearAll}
            />
          </div>

          <div className="lg:col-span-9">
            <ActiveFilters
              selected={initialFilters}
              onRemoveOption={handleToggleOption}
              onResetPrice={() => handlePriceChange(undefined, undefined)}
              onClearAll={handleClearAll}
            />

            <ProductGrid
              products={products}
              columns={gridCols}
              onResetFilters={handleClearAll}
            />

            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        </div>
      </Container>

      <FilterDrawer
        isOpen={isFilterDrawerOpen}
        onClose={() => setIsFilterDrawerOpen(false)}
        facets={facets}
        selected={initialFilters}
        onToggleOption={handleToggleOption}
        onPriceChange={handlePriceChange}
        onClearAll={handleClearAll}
        resultCount={total}
      />
    </div>
  );
}
