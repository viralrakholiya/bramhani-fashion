import { ProductCard } from '@/components/product/ProductCard';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import type { Product } from '@/types';

export interface ProductGridProps {
  products: Product[];
  columns?: 2 | 3 | 4;
  onResetFilters?: () => void;
}

export function ProductGrid({
  products,
  columns = 3,
  onResetFilters,
}: ProductGridProps) {
  if (!products.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-theme border border-border bg-surface py-16 px-6 text-center">
        <p className="font-heading text-2xl text-foreground">
          No matching pieces found
        </p>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Try clearing a few filters or exploring another fabric or silhouette.
        </p>
        {onResetFilters && (
          <Button
            variant="secondary"
            className="mt-6"
            onClick={onResetFilters}
          >
            Reset All Filters
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'grid gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10',
        columns === 2 && 'grid-cols-2',
        columns === 3 && 'grid-cols-2 lg:grid-cols-3',
        columns === 4 && 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4'
      )}
    >
      {products.map((product, idx) => (
        <ProductCard key={product.id} product={product} priority={idx < 4} />
      ))}
    </div>
  );
}
