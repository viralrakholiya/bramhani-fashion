'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';
import { useWishlist } from '@/hooks/useWishlist';
import type { Product } from '@/types';

export default function WishlistPage() {
  const { hydrated, productIds, clearWishlist } = useWishlist();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hydrated || productIds.length === 0) return;

    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productIds }),
        });
        const data = await res.json();
        if (active) setProducts(data.products || []);
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [hydrated, productIds]);

  const visibleProducts = productIds.length === 0 ? [] : products;

  return (
    <Container className="pb-16">
      <Breadcrumb items={[{ label: 'Wishlist' }]} />

      <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-heading text-3xl sm:text-4xl font-normal text-foreground">
            Saved Wishlist
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {productIds.length} saved{' '}
            {productIds.length === 1 ? 'piece' : 'pieces'}
          </p>
        </div>

        {productIds.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearWishlist}>
            Clear Wishlist
          </Button>
        )}
      </div>

      <div className="mt-8">
        {!hydrated || loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <ProductCardSkeleton />
            <ProductCardSkeleton />
            <ProductCardSkeleton />
            <ProductCardSkeleton />
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-theme border border-border bg-surface py-16 px-6 text-center">
            <Heart className="h-10 w-10 text-muted-foreground" />
            <h2 className="mt-4 font-heading text-2xl text-foreground">
              Your wishlist is empty
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Tap the heart icon on any product to save your favourites here.
            </p>
            <Link href="/collections/all" className="mt-6">
              <Button variant="primary">Explore Collections</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </Container>
  );
}
