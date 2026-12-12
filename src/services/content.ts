import { unstable_cache } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { parseHtmlToSections } from '@/lib/html';
import { resolveImageUrl } from '@/lib/media';
import type { HeroSlide } from '@/components/home/HeroSlider';
import type { UspItem } from '@/components/home/UspStrip';
import type { CategoryTileItem } from '@/components/home/CategoryTiles';
import type { PromoBannerProps } from '@/components/home/PromoBanner';
import type { OccasionTile } from '@/components/home/OccasionTiles';
import type { TestimonialItem } from '@/components/home/Testimonials';
import type { InstagramPost } from '@/components/home/InstagramGallery';
import type {
  BlogPost,
  MegaMenuColumn,
  MenuItem,
  StaticPageContent,
} from '@/types';

export interface HomeSectionRecord {
  id: string;
  type: string;
  config: Record<string, unknown>;
  sortOrder: number;
  isActive: boolean;
}

export interface DbBannerRecord {
  id: string;
  placement: string;
  title: string | null;
  subtitle: string | null;
  image: string;
  mobileImage: string | null;
  ctaText: string | null;
  ctaLink: string | null;
  sortOrder: number;
}

export interface DbCategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  sortOrder: number;
}

const getCachedHeaderMenu = unstable_cache(
  async (): Promise<MenuItem[]> => {
    const menu = await prisma.menu.findUnique({
      where: { name: 'header' },
      include: {
        items: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    if (!menu || menu.items.length === 0) {
      return [];
    }

    const byParent = new Map<string | null, typeof menu.items>();
    for (const item of menu.items) {
      const key = item.parentId ?? null;
      const list = byParent.get(key) ?? [];
      list.push(item);
      byParent.set(key, list);
    }

    const topItems = byParent.get(null) ?? [];

    return topItems.map((top): MenuItem => {
      const children = byParent.get(top.id) ?? [];
      const columns: MegaMenuColumn[] = [];

      if (children.length > 0) {
        const directLinks: { label: string; href: string }[] = [];

        for (const child of children) {
          const grandChildren = byParent.get(child.id) ?? [];
          if (grandChildren.length > 0) {
            columns.push({
              title: child.label,
              links: grandChildren.map((gc) => ({
                label: gc.label,
                href: gc.link,
              })),
            });
          } else {
            directLinks.push({
              label: child.label,
              href: child.link,
            });
          }
        }

        if (directLinks.length > 0) {
          columns.unshift({
            title: top.label,
            links: directLinks,
          });
        }
      }

      const featuredSrc = top.image ? resolveImageUrl(top.image) : '';

      return {
        id: top.id,
        label: top.label,
        href: top.link,
        ...(featuredSrc
          ? {
              featuredImage: {
                src: featuredSrc,
                alt: top.label,
                title: top.label,
                href: top.link,
              },
            }
          : {}),
        ...(columns.length > 0 ? { columns } : {}),
      };
    });
  },
  ['store-header-menu'],
  { tags: ['menus'], revalidate: 3600 }
);

export async function getMenu(): Promise<MenuItem[]> {
  try {
    return await getCachedHeaderMenu();
  } catch (err) {
    console.warn(
      '[content] Failed to load header menu from database:',
      err instanceof Error ? err.message : err
    );
    return [];
  }
}

const getCachedHomeData = unstable_cache(
  async () => {
    const [sections, banners, categories, testimonials] = await Promise.all([
      prisma.homeSection.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.banner.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.testimonial.findMany({
        where: { isActive: true },
      }),
    ]);

    return { sections, banners, categories, testimonials };
  },
  ['store-home-data'],
  { tags: ['homepage', 'banners', 'categories', 'testimonials'], revalidate: 3600 }
);

export async function getHomeSectionsData(): Promise<{
  sections: HomeSectionRecord[];
  banners: DbBannerRecord[];
  categories: DbCategoryRecord[];
  testimonials: TestimonialItem[];
}> {
  try {
    const data = await getCachedHomeData();
    return {
      sections: data.sections.map((s) => ({
        id: s.id,
        type: s.type,
        config:
          s.config && typeof s.config === 'object' && !Array.isArray(s.config)
            ? (s.config as Record<string, unknown>)
            : {},
        sortOrder: s.sortOrder,
        isActive: s.isActive,
      })),
      banners: data.banners.map((b) => ({
        id: b.id,
        placement: b.placement,
        title: b.title,
        subtitle: b.subtitle,
        image: resolveImageUrl(b.image, '/images/products/placeholder.jpg'),
        mobileImage: b.mobileImage ? resolveImageUrl(b.mobileImage) : null,
        ctaText: b.ctaText,
        ctaLink: b.ctaLink,
        sortOrder: b.sortOrder,
      })),
      categories: data.categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        image: resolveImageUrl(c.image, '/images/products/placeholder.jpg'),
        sortOrder: c.sortOrder,
      })),
      testimonials: data.testimonials.map((t) => ({
        id: t.id,
        quote: t.text,
        author: t.name,
        location: 'Verified Customer',
        productTitle: '',
        rating: t.rating,
      })),
    };
  } catch (err) {
    console.warn(
      '[content] Failed to load home sections from database:',
      err instanceof Error ? err.message : err
    );
    return {
      sections: [],
      banners: [],
      categories: [],
      testimonials: [],
    };
  }
}

export async function getHomeContent(): Promise<{
  heroSlides: HeroSlide[];
  uspItems: UspItem[];
  categoryTiles: CategoryTileItem[];
  promoBanner: PromoBannerProps;
  occasionTiles: OccasionTile[];
  testimonials: TestimonialItem[];
  instagramPosts: InstagramPost[];
}> {
  const { sections, banners, categories, testimonials } =
    await getHomeSectionsData();

  const byType = new Map(sections.map((s) => [s.type, s.config]));

  const heroConfig = byType.get('hero') ?? {};
  const heroBannerIds = Array.isArray(heroConfig.bannerIds)
    ? heroConfig.bannerIds.map(String)
    : [];
  const activeHeroBanners = banners.filter((b) => b.placement === 'hero');
  const selectedHeroBanners =
    heroBannerIds.length > 0
      ? heroBannerIds
          .map((id) => activeHeroBanners.find((b) => b.id === id))
          .filter((b): b is DbBannerRecord => Boolean(b))
      : activeHeroBanners;

  const heroSlides: HeroSlide[] = selectedHeroBanners.map((b) => ({
    id: b.id,
    eyebrow: '',
    title: b.title || '',
    subtitle: b.subtitle || '',
    ctaLabel: b.ctaText || 'Shop Now',
    ctaHref: b.ctaLink || '/collections/all',
    image: b.image,
    textTone: 'light',
  }));

  const uspConfig = byType.get('usp') ?? {};
  const uspItems: UspItem[] = Array.isArray(uspConfig.items)
    ? (uspConfig.items as UspItem[])
    : [];

  const catConfig = byType.get('categories') ?? {};
  const catIds = Array.isArray(catConfig.categoryIds)
    ? catConfig.categoryIds.map(String)
    : [];
  const catLimit = typeof catConfig.limit === 'number' ? catConfig.limit : 8;
  const selectedCats =
    catIds.length > 0
      ? catIds
          .map((id) => categories.find((c) => c.id === id))
          .filter((c): c is DbCategoryRecord => Boolean(c))
      : categories;
  const categoryTiles: CategoryTileItem[] = selectedCats
    .slice(0, catLimit)
    .map((c) => ({
      id: c.id,
      label: c.name,
      subtitle: c.description || undefined,
      href: `/collections/${c.slug}`,
      image: c.image || '/images/products/placeholder.jpg',
    }));

  const promoConfig = byType.get('promoBanner') ?? {};
  const promoBanner: PromoBannerProps = {
    eyebrow:
      typeof promoConfig.eyebrow === 'string' ? promoConfig.eyebrow : 'Featured Edit',
    title:
      typeof promoConfig.title === 'string'
        ? promoConfig.title
        : 'Curated Essentials',
    description:
      typeof promoConfig.description === 'string' ? promoConfig.description : '',
    highlights: Array.isArray(promoConfig.highlights)
      ? promoConfig.highlights.map(String)
      : [],
    ctaLabel:
      typeof promoConfig.ctaLabel === 'string'
        ? promoConfig.ctaLabel
        : 'Shop Collection',
    ctaHref:
      typeof promoConfig.ctaHref === 'string'
        ? promoConfig.ctaHref
        : '/collections/all',
    secondaryCtaLabel:
      typeof promoConfig.secondaryCtaLabel === 'string' &&
      promoConfig.secondaryCtaLabel
        ? promoConfig.secondaryCtaLabel
        : undefined,
    secondaryCtaHref:
      typeof promoConfig.secondaryCtaHref === 'string' &&
      promoConfig.secondaryCtaHref
        ? promoConfig.secondaryCtaHref
        : undefined,
    image: resolveImageUrl(
      typeof promoConfig.image === 'string' ? promoConfig.image : '',
      '/images/products/placeholder.jpg'
    ),
  };

  const occasionsConfig = byType.get('occasions') ?? {};
  const occasionTiles: OccasionTile[] = Array.isArray(occasionsConfig.tiles)
    ? (occasionsConfig.tiles as OccasionTile[]).map((t) => ({
        ...t,
        image: resolveImageUrl(t.image, '/images/products/placeholder.jpg'),
      }))
    : [];

  const igConfig = byType.get('instagram') ?? {};
  const handle =
    typeof igConfig.handle === 'string' && igConfig.handle
      ? igConfig.handle
      : '@storefront';
  const instagramPosts: InstagramPost[] = Array.isArray(igConfig.posts)
    ? (
        igConfig.posts as {
          id: string;
          image: string;
          caption?: string;
          href?: string;
        }[]
      ).map((p) => ({
        id: p.id,
        image: resolveImageUrl(p.image, '/images/products/placeholder.jpg'),
        caption: p.caption || '',
        href: p.href || '/collections/all',
        handle,
      }))
    : [];

  return {
    heroSlides,
    uspItems,
    categoryTiles,
    promoBanner,
    occasionTiles,
    testimonials,
    instagramPosts,
  };
}

const getCachedStaticPages = unstable_cache(
  async (): Promise<StaticPageContent[]> => {
    const rows = await prisma.page.findMany({
      where: { isActive: true },
    });

    const today = new Date().toISOString().slice(0, 10);

    return rows.map((row) => ({
      slug: row.slug,
      title: row.h1Tag?.trim() || row.title,
      subtitle: row.seoDesc?.trim() || '',
      seoTitle: row.seoTitle?.trim() || undefined,
      seoDesc: row.seoDesc?.trim() || undefined,
      updatedAt: today,
      sections: parseHtmlToSections(row.content),
    }));
  },
  ['store-static-pages'],
  { tags: ['pages'], revalidate: 3600 }
);

export async function getStaticPage(
  slug: string
): Promise<StaticPageContent | null> {
  const pages = await getAllStaticPages();
  return pages.find((p) => p.slug === slug) ?? null;
}

export async function getAllStaticPages(): Promise<StaticPageContent[]> {
  try {
    return await getCachedStaticPages();
  } catch (err) {
    console.warn(
      '[content] Failed to load static pages from database:',
      err instanceof Error ? err.message : err
    );
    return [];
  }
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  return [];
}

export async function getBlogPostBySlug(
  _slug: string
): Promise<BlogPost | null> {
  void _slug;
  return null;
}
