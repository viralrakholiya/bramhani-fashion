import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/checkout',
        '/order-success/',
        '/account/',
        '/cart',
        '/wishlist',
        '/track-order',
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
