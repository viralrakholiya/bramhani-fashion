import { unstable_cache } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { htmlToLines, stripHtml } from '@/lib/html';
import { resolveImageUrl } from '@/lib/media';
import { getDiscountPercent } from '@/lib/utils';
import type {
  FilterGroupConfig,
  Product,
  ProductAttributes,
  ProductColorOption,
  ProductFilterParams,
  ProductSizeOption,
  ProductVariant,
} from '@/types';

export interface FilterOptionCount {
  value: string;
  label: string;
  hex?: string;
  count: number;
}

export interface AvailableFilterFacet {
  key: FilterGroupConfig['key'];
  label: string;
  type: FilterGroupConfig['type'];
  options: FilterOptionCount[];
  priceBounds?: { min: number; max: number };
}

interface InternalProductRecord {
  product: Product;
  collectionIds: string[];
  parentCategorySlug?: string;
}

function asTrimmedString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function mapAttributes(raw: unknown): ProductAttributes {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const obj = raw as Record<string, unknown>;
  const mapped: ProductAttributes = {
    fabric: asTrimmedString(obj.fabric),
    occasion: asTrimmedString(obj.occasion),
    pattern: asTrimmedString(obj.pattern),
    style: asTrimmedString(obj.style),
    sleeveLength: asTrimmedString(obj.sleeveLength) ?? asTrimmedString(obj.sleeve),
    neck: asTrimmedString(obj.neck),
    care: asTrimmedString(obj.care),
    fit: asTrimmedString(obj.fit),
    craft: asTrimmedString(obj.craft),
    length: asTrimmedString(obj.length),
  };

  for (const [key, val] of Object.entries(obj)) {
    if (key === 'sleeve') continue;
    const strVal = asTrimmedString(val);
    if (strVal && !(key in mapped)) {
      (mapped as Record<string, string | undefined>)[key] = strVal;
    }
  }

  return mapped;
}

const DEFAULT_SHIPPING_AND_RETURNS = [
  'Dispatches within 24–48 business hours',
  'Complimentary standard shipping on qualifying orders',
  'Easy returns and size exchanges on eligible orders',
];

const getCachedProductRecords = unstable_cache(
  async (): Promise<InternalProductRecord[]> => {
    const rows = await prisma.product.findMany({
      where: { isActive: true },
      include: {
        category: {
          include: {
            parent: true,
          },
        },
        images: {
          orderBy: { sortOrder: 'asc' },
        },
        variants: true,
        collections: {
          include: {
            collection: true,
          },
        },
        reviews: {
          where: { isApproved: true },
          select: { rating: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return rows.map((row): InternalProductRecord => {
      const price = Number(row.price);
      const compareAtPrice =
        row.comparePrice != null ? Number(row.comparePrice) : undefined;

      const images = row.images.map((img) => resolveImageUrl(img.url));

      const colorMap = new Map<
        string,
        { name: string; hex: string; images: string[] }
      >();
      for (const v of row.variants) {
        const colorName = v.color?.trim();
        if (!colorName || colorMap.has(colorName)) continue;
        const colorImgs = row.images
          .filter(
            (img) => img.color?.trim().toLowerCase() === colorName.toLowerCase()
          )
          .map((img) => resolveImageUrl(img.url));
        colorMap.set(colorName, {
          name: colorName,
          hex: v.colorHex?.trim() || 'var(--color-foreground)',
          images: colorImgs,
        });
      }
      const colors: ProductColorOption[] = Array.from(colorMap.values()).map(
        (c) => ({
          name: c.name,
          hex: c.hex,
          ...(c.images.length > 0 ? { images: c.images } : {}),
        })
      );

      const sizeMap = new Map<string, number>();
      for (const v of row.variants) {
        const sizeLabel = v.size?.trim();
        if (!sizeLabel) continue;
        sizeMap.set(sizeLabel, (sizeMap.get(sizeLabel) ?? 0) + v.stock);
      }
      const sizes: ProductSizeOption[] = Array.from(sizeMap.entries()).map(
        ([label, stockCount]) => ({
          label,
          inStock: stockCount > 0,
          stockCount,
        })
      );

      const variants: ProductVariant[] = row.variants.map((v) => ({
        sku: v.sku || v.id,
        color: v.color?.trim() || 'Standard',
        size: v.size?.trim() || 'Free Size',
        price: v.price != null ? Number(v.price) : price,
        compareAtPrice,
        stock: v.stock,
      }));

      const totalStock = row.variants.reduce((sum, v) => sum + v.stock, 0);
      const inStock = totalStock > 0;

      const reviewCount = row.reviews.length;
      const rating =
        reviewCount > 0
          ? Number(
              (
                row.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
              ).toFixed(1)
            )
          : 0;

      const activeCollections = row.collections.filter(
        (pc) => pc.collection.isActive
      );

      const tags = Array.isArray(row.tags)
        ? row.tags
            .filter((t): t is string => typeof t === 'string' && Boolean(t.trim()))
            .map((t) => t.trim())
        : [];

      const fabricAndCare = htmlToLines(row.fabricCare);

      const product: Product = {
        id: row.id,
        slug: row.slug,
        title: row.title,
        subtitle: row.seoDesc?.trim() || undefined,
        category: row.category?.name ?? 'Apparel',
        categorySlug: row.category?.slug ?? 'all',
        collections: activeCollections.map((pc) => pc.collection.slug),
        price,
        compareAtPrice,
        rating,
        reviewCount,
        isNew: row.isNew,
        isBestseller: row.isBestseller,
        isFeatured: row.isFeatured,
        inStock,
        lowStockThreshold: 5,
        totalStock,
        images,
        colors,
        sizes,
        variants,
        attributes: mapAttributes(row.attributes),
        description: stripHtml(row.description),
        fabricAndCare:
          fabricAndCare.length > 0
            ? fabricAndCare
            : ['See product care label for detailed instructions.'],
        shippingAndReturns: DEFAULT_SHIPPING_AND_RETURNS,
        tags,
        seoTitle: row.seoTitle?.trim() || undefined,
        seoDesc: row.seoDesc?.trim() || undefined,
        createdAt: row.createdAt.toISOString(),
      };

      return {
        product,
        collectionIds: activeCollections.map((pc) => pc.collectionId),
        parentCategorySlug:
          row.category?.parent?.isActive ? row.category.parent.slug : undefined,
      };
    });
  },
  ['store-products-all'],
  { tags: ['products', 'collections', 'categories'], revalidate: 3600 }
);

async function loadProductRecords(): Promise<InternalProductRecord[]> {
  try {
    return await getCachedProductRecords();
  } catch (err) {
    console.warn(
      '[products] Failed to load products from database:',
      err instanceof Error ? err.message : err
    );
    return [];
  }
}

function filterRecordsByCollectionSlug(
  records: InternalProductRecord[],
  collectionSlug?: string
): InternalProductRecord[] {
  if (!collectionSlug || collectionSlug === 'all') {
    return records;
  }
  return records.filter(({ product, parentCategorySlug }) => {
    if (
      product.collections.includes(collectionSlug) ||
      product.categorySlug === collectionSlug ||
      parentCategorySlug === collectionSlug
    ) {
      return true;
    }
    if (collectionSlug === 'new-arrivals' && product.isNew) return true;
    if (collectionSlug === 'bestsellers' && product.isBestseller) return true;
    if (collectionSlug === 'featured' && product.isFeatured) return true;
    return false;
  });
}

export async function getAllProducts(): Promise<Product[]> {
  const records = await loadProductRecords();
  return records.map((r) => r.product);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const records = await loadProductRecords();
  return records.find((r) => r.product.slug === slug)?.product ?? null;
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (!ids.length) return [];
  const records = await loadProductRecords();
  const map = new Map(records.map((r) => [r.product.id, r.product]));
  return ids.map((id) => map.get(id)).filter((p): p is Product => Boolean(p));
}

export async function getProducts(params: ProductFilterParams = {}): Promise<{
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
}> {
  const records = await loadProductRecords();
  let list = filterRecordsByCollectionSlug(records, params.collectionSlug).map(
    (r) => r.product
  );

  if (params.q && params.q.trim()) {
    const query = params.q.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        (p.subtitle && p.subtitle.toLowerCase().includes(query)) ||
        p.category.toLowerCase().includes(query) ||
        p.tags.some((t) => t.toLowerCase().includes(query)) ||
        (p.attributes.fabric &&
          p.attributes.fabric.toLowerCase().includes(query)) ||
        (p.attributes.occasion &&
          p.attributes.occasion.toLowerCase().includes(query))
    );
  }

  if (params.category?.length) {
    list = list.filter((p) => params.category!.includes(p.category));
  }

  if (params.color?.length) {
    list = list.filter((p) =>
      p.colors.some((c) => params.color!.includes(c.name))
    );
  }

  if (params.fabric?.length) {
    list = list.filter(
      (p) => p.attributes.fabric && params.fabric!.includes(p.attributes.fabric)
    );
  }

  if (params.occasion?.length) {
    list = list.filter(
      (p) =>
        p.attributes.occasion &&
        params.occasion!.includes(p.attributes.occasion)
    );
  }

  if (params.pattern?.length) {
    list = list.filter(
      (p) =>
        p.attributes.pattern && params.pattern!.includes(p.attributes.pattern)
    );
  }

  if (params.size?.length) {
    list = list.filter((p) =>
      p.sizes.some((s) => s.inStock && params.size!.includes(s.label))
    );
  }

  if (params.style?.length) {
    list = list.filter(
      (p) => p.attributes.style && params.style!.includes(p.attributes.style)
    );
  }

  if (params.sleeveLength?.length) {
    list = list.filter(
      (p) =>
        p.attributes.sleeveLength &&
        params.sleeveLength!.includes(p.attributes.sleeveLength)
    );
  }

  if (params.neck?.length) {
    list = list.filter(
      (p) => p.attributes.neck && params.neck!.includes(p.attributes.neck)
    );
  }

  if (params.availability?.length) {
    if (params.availability.includes('In Stock')) {
      list = list.filter((p) => p.inStock);
    }
    if (params.availability.includes('Low Stock')) {
      list = list.filter(
        (p) => p.inStock && p.totalStock <= (p.lowStockThreshold ?? 5)
      );
    }
  }

  if (params.discount?.length) {
    list = list.filter((p) => {
      const pct = getDiscountPercent(p.price, p.compareAtPrice);
      return params.discount!.some((bucket) => {
        if (bucket === '10% and above') return pct >= 10;
        if (bucket === '20% and above') return pct >= 20;
        if (bucket === '25% and above') return pct >= 25;
        return true;
      });
    });
  }

  if (typeof params.minPrice === 'number') {
    list = list.filter((p) => p.price >= params.minPrice!);
  }
  if (typeof params.maxPrice === 'number') {
    list = list.filter((p) => p.price <= params.maxPrice!);
  }

  switch (params.sort) {
    case 'price-asc':
      list.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      list.sort((a, b) => b.price - a.price);
      break;
    case 'newest':
      list.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      break;
    case 'bestselling':
      list.sort((a, b) => {
        if (a.isBestseller !== b.isBestseller) return a.isBestseller ? -1 : 1;
        return b.reviewCount - a.reviewCount;
      });
      break;
    case 'featured':
    default:
      list.sort((a, b) => {
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        if (a.isBestseller !== b.isBestseller) return a.isBestseller ? -1 : 1;
        return b.rating - a.rating;
      });
      break;
  }

  const total = list.length;
  const limit = params.limit ?? 12;
  const page = Math.max(1, params.page ?? 1);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const paginated = list.slice(start, start + limit);

  return {
    products: paginated,
    total,
    page,
    totalPages,
  };
}

export async function getAvailableFilters(
  collectionSlug: string,
  filterGroups: FilterGroupConfig[]
): Promise<AvailableFilterFacet[]> {
  const records = await loadProductRecords();
  const scoped = filterRecordsByCollectionSlug(records, collectionSlug).map(
    (r) => r.product
  );

  const prices = scoped.map((p) => p.price);
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const maxPrice = prices.length ? Math.max(...prices) : 15000;

  return filterGroups
    .map((group): AvailableFilterFacet => {
      if (group.key === 'price') {
        return {
          ...group,
          options: [],
          priceBounds: { min: minPrice, max: maxPrice },
        };
      }

      const counts = new Map<string, { count: number; hex?: string }>();

      for (const product of scoped) {
        if (group.key === 'color') {
          for (const c of product.colors) {
            const prev = counts.get(c.name);
            counts.set(c.name, { count: (prev?.count ?? 0) + 1, hex: c.hex });
          }
        } else if (group.key === 'category') {
          const prev = counts.get(product.category);
          counts.set(product.category, { count: (prev?.count ?? 0) + 1 });
        } else if (group.key === 'size') {
          for (const s of product.sizes) {
            if (!s.inStock) continue;
            const prev = counts.get(s.label);
            counts.set(s.label, { count: (prev?.count ?? 0) + 1 });
          }
        } else if (group.key === 'availability') {
          if (product.inStock) {
            const prev = counts.get('In Stock');
            counts.set('In Stock', { count: (prev?.count ?? 0) + 1 });
          }
          if (
            product.inStock &&
            product.totalStock <= (product.lowStockThreshold ?? 5)
          ) {
            const prev = counts.get('Low Stock');
            counts.set('Low Stock', { count: (prev?.count ?? 0) + 1 });
          }
        } else if (group.key === 'discount') {
          const pct = getDiscountPercent(product.price, product.compareAtPrice);
          for (const [label, min] of [
            ['10% and above', 10],
            ['20% and above', 20],
            ['25% and above', 25],
          ] as const) {
            if (pct >= min) {
              const prev = counts.get(label);
              counts.set(label, { count: (prev?.count ?? 0) + 1 });
            }
          }
        } else {
          const val = product.attributes[group.key];
          if (val) {
            const prev = counts.get(val);
            counts.set(val, { count: (prev?.count ?? 0) + 1 });
          }
        }
      }

      const options: FilterOptionCount[] = Array.from(counts.entries()).map(
        ([value, meta]) => ({
          value,
          label: value,
          hex: meta.hex,
          count: meta.count,
        })
      );

      return {
        ...group,
        options,
      };
    })
    .filter((f) => f.type === 'range' || f.options.length > 0);
}

export async function getRelatedProducts(
  product: Product,
  limit = 4
): Promise<Product[]> {
  const allProducts = await getAllProducts();
  const candidates = allProducts.filter(
    (p) =>
      p.id !== product.id &&
      (p.categorySlug === product.categorySlug ||
        p.collections.some((c) => product.collections.includes(c)))
  );
  if (candidates.length >= limit) {
    return candidates.slice(0, limit);
  }
  const seen = new Set([product.id, ...candidates.map((c) => c.id)]);
  const rest = allProducts.filter((p) => !seen.has(p.id));
  return [...candidates, ...rest].slice(0, limit);
}

export async function getHomeProductCarousels(): Promise<{
  newArrivals: Product[];
  bestsellers: Product[];
  featured: Product[];
}> {
  const allProducts = await getAllProducts();
  return {
    newArrivals: allProducts.filter((p) => p.isNew).slice(0, 8),
    bestsellers: allProducts.filter((p) => p.isBestseller).slice(0, 8),
    featured: allProducts.filter((p) => p.isFeatured).slice(0, 8),
  };
}

export async function getProductsForCarouselSection(options: {
  productIds?: string[];
  collectionId?: string;
  flag?: 'isNew' | 'isBestseller' | 'isFeatured';
  limit?: number;
}): Promise<Product[]> {
  const limit = Math.max(1, options.limit ?? 8);
  const records = await loadProductRecords();

  if (options.productIds?.length) {
    const byId = new Map(records.map((r) => [r.product.id, r.product]));
    const picked = options.productIds
      .map((id) => byId.get(id))
      .filter((p): p is Product => Boolean(p));
    if (picked.length > 0) {
      return picked.slice(0, limit);
    }
  }

  if (options.collectionId) {
    const inCollection = records
      .filter((r) => r.collectionIds.includes(options.collectionId!))
      .map((r) => r.product);
    if (inCollection.length > 0) {
      return inCollection.slice(0, limit);
    }
  }

  if (options.flag) {
    const flagged = records
      .map((r) => r.product)
      .filter((p) => Boolean(p[options.flag!]));
    if (flagged.length > 0) {
      return flagged.slice(0, limit);
    }
  }

  return records.slice(0, limit).map((r) => r.product);
}
