import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CollectionView } from '@/components/collection/CollectionView';
import type { FilterState } from '@/components/collection/FilterSidebar';
import { buildMetadata } from '@/lib/seo';
import { getSiteConfig } from '@/config/site';
import { getCollectionBySlug } from '@/services/collections';
import { getAvailableFilters, getProducts } from '@/services/products';
import type { SortOption } from '@/types';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function toArray(val: string | string[] | undefined): string[] {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [collection, currentSite] = await Promise.all([
    getCollectionBySlug(slug),
    getSiteConfig(),
  ]);
  if (!collection) {
    return buildMetadata({ title: 'Collection Not Found' }, currentSite);
  }
  return buildMetadata(
    {
      title: collection.seoTitle || collection.title,
      description: collection.seoDesc || collection.description,
      path: `/collections/${collection.slug}`,
      image: collection.image,
    },
    currentSite
  );
}

export default async function CollectionDetailPage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;

  const collection = await getCollectionBySlug(slug);
  if (!collection) {
    notFound();
  }

  const initialFilters: FilterState = {
    category: toArray(sp.category),
    color: toArray(sp.color),
    fabric: toArray(sp.fabric),
    occasion: toArray(sp.occasion),
    pattern: toArray(sp.pattern),
    size: toArray(sp.size),
    style: toArray(sp.style),
    sleeveLength: toArray(sp.sleeveLength),
    neck: toArray(sp.neck),
    availability: toArray(sp.availability),
    discount: toArray(sp.discount),
    minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
    maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
  };

  const sort = (
    typeof sp.sort === 'string' ? sp.sort : 'featured'
  ) as SortOption;
  const page = sp.page ? Math.max(1, Number(sp.page)) : 1;

  const [{ products, total, totalPages }, facets] = await Promise.all([
    getProducts({
      collectionSlug: collection.slug,
      ...initialFilters,
      sort,
      page,
      limit: 12,
    }),
    getAvailableFilters(collection.slug, collection.filterGroups),
  ]);

  return (
    <CollectionView
      collection={collection}
      products={products}
      total={total}
      page={page}
      totalPages={totalPages}
      facets={facets}
      initialFilters={initialFilters}
      initialSort={sort}
    />
  );
}
