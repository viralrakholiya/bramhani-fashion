import type { MetadataRoute } from 'next';
import { getSiteConfig } from '@/config/site';
import { getSiteUrl } from '@/lib/seo';
import { getCollections } from '@/services/collections';
import { getAllStaticPages, getBlogPosts } from '@/services/content';
import { getAllProducts } from '@/services/products';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const [site, products, collections, pages, posts] = await Promise.all([
    getSiteConfig(),
    getAllProducts(),
    getCollections(),
    getAllStaticPages(),
    getBlogPosts(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/collections`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/search`, changeFrequency: 'weekly', priority: 0.6 },
    ...(site.features.blog
      ? [{ url: `${baseUrl}/blog`, changeFrequency: 'weekly' as const, priority: 0.7 }]
      : []),
  ];

  const collectionRoutes: MetadataRoute.Sitemap = collections.map((col) => ({
    url: `${baseUrl}/collections/${col.slug}`,
    changeFrequency: 'daily',
    priority: 0.85,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((prod) => ({
    url: `${baseUrl}/products/${prod.slug}`,
    lastModified: new Date(prod.createdAt),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const pageRoutes: MetadataRoute.Sitemap = pages.map((p) => ({
    url: `${baseUrl}/pages/${p.slug}`,
    changeFrequency: 'monthly',
    priority: 0.5,
  }));

  const blogRoutes: MetadataRoute.Sitemap = site.features.blog
    ? posts.map((post) => ({
        url: `${baseUrl}/blog/${post.slug}`,
        changeFrequency: 'monthly',
        priority: 0.6,
      }))
    : [];

  return [
    ...staticRoutes,
    ...collectionRoutes,
    ...productRoutes,
    ...pageRoutes,
    ...blogRoutes,
  ];
}
