import { unstable_cache } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { stripHtml } from '@/lib/html';
import { resolveImageUrl } from '@/lib/media';
import { getAllProducts } from '@/services/products';
import type { Collection, FilterGroupConfig } from '@/types';

const DEFAULT_FILTER_GROUPS: FilterGroupConfig[] = [
  { key: 'category', label: 'Category', type: 'checkbox' },
  { key: 'color', label: 'Color', type: 'swatch' },
  { key: 'price', label: 'Price', type: 'range' },
  { key: 'fabric', label: 'Fabric', type: 'checkbox' },
  { key: 'occasion', label: 'Occasion', type: 'checkbox' },
  { key: 'pattern', label: 'Pattern & Print', type: 'checkbox' },
  { key: 'size', label: 'Size', type: 'checkbox' },
  { key: 'style', label: 'Silhouette', type: 'checkbox' },
  { key: 'sleeveLength', label: 'Sleeve Length', type: 'checkbox' },
  { key: 'neck', label: 'Neckline', type: 'checkbox' },
  { key: 'availability', label: 'Availability', type: 'checkbox' },
  { key: 'discount', label: 'Discount', type: 'checkbox' },
];

const BUILTIN_COLLECTIONS: Omit<Collection, 'productCount'>[] = [
  {
    id: 'col-all',
    slug: 'all',
    title: 'All Products',
    description: 'Explore our complete curated catalog.',
    image: '/images/products/placeholder.jpg',
    filterGroups: DEFAULT_FILTER_GROUPS,
  },
  {
    id: 'col-new-arrivals',
    slug: 'new-arrivals',
    title: 'New Arrivals',
    description: 'Latest additions to our collection.',
    image: '/images/products/placeholder.jpg',
    filterGroups: DEFAULT_FILTER_GROUPS,
  },
  {
    id: 'col-bestsellers',
    slug: 'bestsellers',
    title: 'Bestsellers',
    description: 'Our most loved styles and customer favourites.',
    image: '/images/products/placeholder.jpg',
    filterGroups: DEFAULT_FILTER_GROUPS,
  },
  {
    id: 'col-featured',
    slug: 'featured',
    title: 'Featured',
    description: 'Editor picks and featured selections.',
    image: '/images/products/placeholder.jpg',
    filterGroups: DEFAULT_FILTER_GROUPS,
  },
];

const getCachedCollectionsAndCategories = unstable_cache(
  async () => {
    const [collections, categories] = await Promise.all([
      prisma.collection.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.category.findMany({
        where: { isActive: true },
        include: {
          parent: {
            select: { slug: true, isActive: true },
          },
        },
        orderBy: { sortOrder: 'asc' },
      }),
    ]);

    return { collections, categories };
  },
  ['store-collections-and-categories'],
  { tags: ['collections', 'categories'], revalidate: 3600 }
);

function countForSlug(
  slug: string,
  products: Awaited<ReturnType<typeof getAllProducts>>,
  childSlugsByParent: Map<string, Set<string>>
): number {
  if (slug === 'all') return products.length;
  const matchingCategorySlugs = new Set<string>([slug]);
  const children = childSlugsByParent.get(slug);
  if (children) {
    for (const c of children) matchingCategorySlugs.add(c);
  }

  return products.filter((p) => {
    if (
      p.collections.includes(slug) ||
      matchingCategorySlugs.has(p.categorySlug)
    ) {
      return true;
    }
    if (slug === 'new-arrivals' && p.isNew) return true;
    if (slug === 'bestsellers' && p.isBestseller) return true;
    if (slug === 'featured' && p.isFeatured) return true;
    return false;
  }).length;
}

export async function getCollections(): Promise<Collection[]> {
  try {
    const [{ collections, categories }, products] = await Promise.all([
      getCachedCollectionsAndCategories(),
      getAllProducts(),
    ]);

    const childSlugsByParent = new Map<string, Set<string>>();
    for (const cat of categories) {
      if (cat.parent?.isActive && cat.parent.slug) {
        const set = childSlugsByParent.get(cat.parent.slug) ?? new Set();
        set.add(cat.slug);
        childSlugsByParent.set(cat.parent.slug, set);
      }
    }

    const result: Collection[] = [];
    const seenSlugs = new Set<string>();

    const allBuiltin = BUILTIN_COLLECTIONS[0];
    seenSlugs.add(allBuiltin.slug);
    result.push({
      ...allBuiltin,
      image:
        products[0]?.images[0] || resolveImageUrl('', '/images/products/placeholder.jpg'),
      productCount: products.length,
    });

    for (const col of collections) {
      seenSlugs.add(col.slug);
      const img = resolveImageUrl(
        col.banner,
        products.find((p) => p.collections.includes(col.slug))?.images[0] ||
          '/images/products/placeholder.jpg'
      );
      result.push({
        id: col.id,
        slug: col.slug,
        title: col.h1Tag?.trim() || col.name,
        description: stripHtml(col.description) || col.seoDesc || '',
        image: img,
        bannerImage: col.banner ? resolveImageUrl(col.banner) : undefined,
        productCount: countForSlug(col.slug, products, childSlugsByParent),
        seoTitle: col.seoTitle?.trim() || undefined,
        seoDesc: col.seoDesc?.trim() || undefined,
        filterGroups: DEFAULT_FILTER_GROUPS,
      });
    }

    for (const cat of categories) {
      if (seenSlugs.has(cat.slug)) continue;
      seenSlugs.add(cat.slug);
      const count = countForSlug(cat.slug, products, childSlugsByParent);
      const fallbackProdImg = products.find(
        (p) => p.categorySlug === cat.slug
      )?.images[0];
      result.push({
        id: cat.id,
        slug: cat.slug,
        title: cat.h1Tag?.trim() || cat.name,
        description: stripHtml(cat.description) || cat.seoDesc || '',
        image: resolveImageUrl(
          cat.image,
          fallbackProdImg || '/images/products/placeholder.jpg'
        ),
        productCount: count,
        seoTitle: cat.seoTitle?.trim() || undefined,
        seoDesc: cat.seoDesc?.trim() || undefined,
        filterGroups: DEFAULT_FILTER_GROUPS,
      });
    }

    return result;
  } catch (err) {
    console.warn(
      '[collections] Failed to load collections from database:',
      err instanceof Error ? err.message : err
    );
    return BUILTIN_COLLECTIONS.map((c) => ({ ...c, productCount: 0 }));
  }
}

export async function getCollectionBySlug(
  slug: string
): Promise<Collection | null> {
  const all = await getCollections();
  const existing = all.find((c) => c.slug === slug);
  if (existing) return existing;

  const builtin = BUILTIN_COLLECTIONS.find((b) => b.slug === slug);
  if (builtin) {
    const products = await getAllProducts();
    const count = countForSlug(slug, products, new Map());
    return {
      ...builtin,
      image: products[0]?.images[0] || builtin.image,
      productCount: count,
    };
  }

  return null;
}
