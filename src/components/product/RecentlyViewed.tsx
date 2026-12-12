'use client';

import { useEffect, useMemo } from 'react';
import { SectionHeading } from '@/components/common/SectionHeading';
import { ProductCard } from '@/components/product/ProductCard';
import { useWishlist } from '@/hooks/useWishlist';
import type { Product } from '@/types';

export interface RecentlyViewedProps {
  currentProductId: string;
  allProducts: Product[];
}

export function RecentlyViewed({
  currentProductId,
  allProducts,
}: RecentlyViewedProps) {
  const { hydrated, recentlyViewedIds, addRecentlyViewed } = useWishlist();

  useEffect(() => {
    addRecentlyViewed(currentProductId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentProductId]);

  const recentProducts = useMemo(() => {
    if (!hydrated) return [];
    const map = new Map(allProducts.map((p) => [p.id, p]));
    return recentlyViewedIds
      .filter((id) => id !== currentProductId)
      .map((id) => map.get(id))
      .filter((p): p is Product => Boolean(p))
      .slice(0, 4);
  }, [hydrated, recentlyViewedIds, currentProductId, allProducts]);

  if (!recentProducts.length) return null;

  return (
    <section className="mt-16 border-t border-border pt-12">
      <SectionHeading
        eyebrow="Your Browsing History"
        title="Recently Viewed"
        align="left"
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {recentProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
