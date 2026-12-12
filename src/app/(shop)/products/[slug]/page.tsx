import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Container } from '@/components/common/Container';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { ProductDetailView } from '@/components/product/ProductDetailView';
import { CraftBanner } from '@/components/product/CraftBanner';
import { ProductFaq } from '@/components/product/ProductFaq';
import { ReviewList } from '@/components/product/ReviewList';
import { RelatedProducts } from '@/components/product/RelatedProducts';
import { RecentlyViewed } from '@/components/product/RecentlyViewed';
import {
  buildMetadata,
  buildProductJsonLd,
  safeJsonLdStringify,
} from '@/lib/seo';
import { getSiteConfig } from '@/config/site';
import {
  getAllProducts,
  getProductBySlug,
  getRelatedProducts,
} from '@/services/products';
import { getRatingBreakdown, getReviewsByProductId } from '@/services/reviews';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [product, currentSite] = await Promise.all([
    getProductBySlug(slug),
    getSiteConfig(),
  ]);
  if (!product) {
    return buildMetadata({ title: 'Product Not Found' }, currentSite);
  }
  return buildMetadata(
    {
      title: product.seoTitle || product.title,
      description: product.seoDesc || product.subtitle || product.description,
      path: `/products/${product.slug}`,
      image: product.images[0],
    },
    currentSite
  );
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const [reviews, ratingBreakdown, relatedProducts, allProducts, currentSite] =
    await Promise.all([
      getReviewsByProductId(product.id),
      getRatingBreakdown(product.id),
      getRelatedProducts(product, 4),
      getAllProducts(),
      getSiteConfig(),
    ]);

  const jsonLd = buildProductJsonLd(product, currentSite);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />
      <Container className="pb-24 lg:pb-16">
        <Breadcrumb
          items={[
            {
              label: product.category,
              href: `/collections/${product.categorySlug}`,
            },
            { label: product.title },
          ]}
        />

        <div className="mt-2">
          <ProductDetailView product={product} />
        </div>

        <CraftBanner product={product} />

        <ReviewList
          reviews={reviews}
          average={ratingBreakdown.total > 0 ? ratingBreakdown.average : product.rating}
          totalCount={
            ratingBreakdown.total > 0
              ? ratingBreakdown.total
              : product.reviewCount
          }
          distribution={ratingBreakdown.distribution}
        />

        <ProductFaq product={product} />

        <RelatedProducts products={relatedProducts} />

        <RecentlyViewed
          currentProductId={product.id}
          allProducts={allProducts}
        />
      </Container>
    </>
  );
}
