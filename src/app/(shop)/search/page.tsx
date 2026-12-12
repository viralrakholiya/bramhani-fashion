import Link from 'next/link';
import { Search } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { Button } from '@/components/ui/Button';
import { ProductGrid } from '@/components/collection/ProductGrid';
import { getSiteConfig } from '@/config/site';
import { buildMetadata } from '@/lib/seo';
import { getProducts } from '@/services/products';

export async function generateMetadata() {
  const currentSite = await getSiteConfig();
  return buildMetadata(
    {
      title: 'Search',
      description: `Search products and curated collections at ${currentSite.brand.name}.`,
      path: '/search',
    },
    currentSite
  );
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = '' } = await searchParams;
  const query = q.trim();
  const { products, total } = await getProducts({ q: query, limit: 24 });

  return (
    <Container className="pb-16">
      <Breadcrumb items={[{ label: 'Search' }]} />

      <div className="mt-2 border-b border-border pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
          Search Results
        </p>
        <h1 className="mt-1 font-heading text-3xl sm:text-4xl font-normal text-foreground">
          {query ? `Results for "${query}"` : 'Browse Our Catalogue'}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {total} {total === 1 ? 'piece' : 'pieces'} found
        </p>
      </div>

      <div className="mt-8">
        {products.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-theme border border-border bg-surface py-16 px-6 text-center">
            <Search className="h-10 w-10 text-muted-foreground" />
            <h2 className="mt-4 font-heading text-2xl text-foreground">
              No pieces matched &ldquo;{query}&rdquo;
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Try a broader search term or explore all collections below.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/collections/new-arrivals">
                <Button variant="primary">New Arrivals</Button>
              </Link>
              <Link href="/collections/all">
                <Button variant="secondary">All Collections</Button>
              </Link>
            </div>
          </div>
        ) : (
          <ProductGrid products={products} columns={4} />
        )}
      </div>
    </Container>
  );
}
