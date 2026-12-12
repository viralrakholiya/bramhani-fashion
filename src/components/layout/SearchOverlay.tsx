'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, TrendingUp, X } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { ImageBox } from '@/components/ui/ImageBox';
import { Price } from '@/components/ui/Price';
import { Skeleton } from '@/components/ui/Skeleton';
import { useDebounce } from '@/hooks/useDebounce';
import { useUIStore } from '@/store/ui';
import type { Product } from '@/types';

const DEFAULT_TRENDING_QUERIES = ['New Arrivals', 'Bestsellers', 'Featured'];

export interface SearchOverlayProps {
  trendingQueries?: string[];
}

export function SearchOverlay({
  trendingQueries = DEFAULT_TRENDING_QUERIES,
}: SearchOverlayProps) {
  const router = useRouter();
  const isOpen = useUIStore((s) => s.isSearchOpen);
  const close = useUIStore((s) => s.closeSearch);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 220);
  const [results, setResults] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, close]);

  useEffect(() => {
    if (!isOpen || !debouncedQuery.trim()) return;

    let active = true;
    const runSearch = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(debouncedQuery.trim())}`
        );
        const data = await res.json();
        if (active) setResults(data.products || []);
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setIsLoading(false);
      }
    };
    runSearch();

    return () => {
      active = false;
    };
  }, [debouncedQuery, isOpen]);

  const visibleResults = debouncedQuery.trim() ? results : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    close();
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Search store"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 bg-foreground/45 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 border-b border-border bg-background shadow-editorial"
          >
            <Container className="py-6">
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-3 border-b border-foreground pb-3"
              >
                <Search className="h-5 w-5 text-muted-foreground" />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products, categories, styles..."
                  className="flex-1 bg-transparent text-base sm:text-lg text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close search"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-btn text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              </form>

              <div className="mt-6">
                {!query.trim() ? (
                  <div>
                    <p className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                      <TrendingUp className="h-3.5 w-3.5 text-primary" />
                      Trending Searches
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(trendingQueries.length > 0
                        ? trendingQueries
                        : DEFAULT_TRENDING_QUERIES
                      ).map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setQuery(item)}
                          className="rounded-btn border border-border bg-surface px-3.5 py-1.5 text-xs text-foreground hover:border-primary hover:text-primary transition-colors"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : isLoading ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className="space-y-2">
                        <Skeleton className="aspect-[3/4] w-full" />
                        <Skeleton className="h-3 w-4/5" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    ))}
                  </div>
                ) : visibleResults.length > 0 ? (
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Top Suggestions
                      </p>
                      <Link
                        href={`/search?q=${encodeURIComponent(query.trim())}`}
                        onClick={close}
                        className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-primary hover:underline"
                      >
                        View all results
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                      {visibleResults.map((product) => (
                        <Link
                          key={product.id}
                          href={`/products/${product.slug}`}
                          onClick={close}
                          className="group space-y-2"
                        >
                          <ImageBox
                            src={product.images[0]}
                            alt={product.title}
                            sizes="(max-width: 768px) 45vw, 180px"
                            className="aspect-[3/4] rounded-theme bg-surface"
                            imageClassName="object-top transition-transform duration-300 group-hover:scale-105"
                          />
                          <h4 className="line-clamp-1 text-xs font-medium text-foreground group-hover:text-primary">
                            {product.title}
                          </h4>
                          <Price
                            price={product.price}
                            compareAtPrice={product.compareAtPrice}
                            size="sm"
                          />
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    No items found matching &ldquo;{query}&rdquo;. Try a broader
                    keyword or browse our collections.
                  </p>
                )}
              </div>
            </Container>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
