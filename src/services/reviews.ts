import { unstable_cache } from 'next/cache';
import { prisma } from '@/lib/prisma';
import type { Review } from '@/types';

const getCachedProductReviews = unstable_cache(
  async (productId: string): Promise<Review[]> => {
    const rows = await prisma.review.findMany({
      where: {
        productId,
        isApproved: true,
      },
      include: {
        customer: {
          include: {
            addresses: {
              where: { isDefault: true },
              take: 1,
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return rows.map((r) => ({
      id: r.id,
      productId: r.productId,
      author: r.name,
      location: r.customer?.addresses[0]?.city || 'Verified Buyer',
      rating: r.rating,
      title: r.title ?? '',
      comment: r.body ?? '',
      verifiedPurchase: Boolean(r.customerId),
      createdAt: r.createdAt.toISOString(),
    }));
  },
  ['store-product-reviews'],
  { tags: ['products'], revalidate: 3600 }
);

export async function getReviewsByProductId(
  productId: string
): Promise<Review[]> {
  try {
    return await getCachedProductReviews(productId);
  } catch (err) {
    console.warn(
      '[reviews] Failed to load reviews from database:',
      err instanceof Error ? err.message : err
    );
    return [];
  }
}

export async function getRatingBreakdown(productId: string): Promise<{
  average: number;
  total: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}> {
  const productReviews = await getReviewsByProductId(productId);
  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };

  for (const r of productReviews) {
    const key = Math.min(5, Math.max(1, Math.round(r.rating))) as
      | 1
      | 2
      | 3
      | 4
      | 5;
    distribution[key] += 1;
  }

  const total = productReviews.length;
  const average =
    total > 0
      ? productReviews.reduce((acc, r) => acc + r.rating, 0) / total
      : 0;

  return { average, total, distribution };
}
