import type { Metadata } from 'next';
import { siteConfig, type SiteConfig } from '@/config/site-defaults';
import type { Product } from '@/types';

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
}

export function buildMetadata(
  {
    title,
    description,
    path = '/',
    image,
  }: {
    title?: string;
    description?: string;
    path?: string;
    image?: string;
  },
  site: SiteConfig = siteConfig
): Metadata {
  const siteUrl = getSiteUrl();
  const fullTitle = title || site.defaultSeo.defaultTitle;
  const metaDesc = description || site.defaultSeo.defaultDescription;
  const ogImg = image || site.brand.ogImage;
  const canonical = `${siteUrl}${path}`;

  return {
    metadataBase: new URL(siteUrl),
    title: fullTitle,
    description: metaDesc,
    alternates: {
      canonical,
    },
    openGraph: {
      title: fullTitle,
      description: metaDesc,
      url: canonical,
      siteName: site.brand.name,
      type: 'website',
      locale: site.currency.locale.replace('-', '_') || 'en_IN',
      images: [
        {
          url: ogImg.startsWith('http') ? ogImg : `${siteUrl}${ogImg}`,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: metaDesc,
      images: [ogImg.startsWith('http') ? ogImg : `${siteUrl}${ogImg}`],
    },
  };
}

export function buildProductJsonLd(
  product: Product,
  site: SiteConfig = siteConfig
) {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description,
    image: product.images.map((img) =>
      img.startsWith('http') ? img : `${siteUrl}${img}`
    ),
    sku: product.id,
    brand: {
      '@type': 'Brand',
      name: site.brand.name,
    },
    offers: {
      '@type': 'Offer',
      url: `${siteUrl}/products/${product.slug}`,
      priceCurrency: site.currency.code,
      price: product.price,
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
    aggregateRating:
      product.reviewCount > 0
        ? {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          }
        : undefined,
  };
}

export function safeJsonLdStringify(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}
