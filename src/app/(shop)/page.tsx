import {
  getHomeSectionsData,
  type DbBannerRecord,
  type DbCategoryRecord,
} from '@/services/content';
import { getProductsForCarouselSection } from '@/services/products';
import { resolveImageUrl } from '@/lib/media';
import { HeroSlider, type HeroSlide } from '@/components/home/HeroSlider';
import { UspStrip, type UspItem } from '@/components/home/UspStrip';
import {
  CategoryTiles,
  type CategoryTileItem,
} from '@/components/home/CategoryTiles';
import { ProductCarousel } from '@/components/home/ProductCarousel';
import { PromoBanner } from '@/components/home/PromoBanner';
import {
  OccasionTiles,
  type OccasionTile,
} from '@/components/home/OccasionTiles';
import { Testimonials } from '@/components/home/Testimonials';
import {
  InstagramGallery,
  type InstagramPost,
} from '@/components/home/InstagramGallery';
import { Newsletter } from '@/components/home/Newsletter';
import { PromoPopup } from '@/components/home/PromoPopup';

export const dynamic = 'force-dynamic';

function str(val: unknown, fallback = ''): string {
  return typeof val === 'string' && val.trim() ? val.trim() : fallback;
}

function num(val: unknown, fallback: number): number {
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

function strArray(val: unknown): string[] {
  return Array.isArray(val)
    ? val.filter((x): x is string => typeof x === 'string' && Boolean(x.trim()))
    : [];
}

export default async function HomePage() {
  const { sections, banners, categories, testimonials } =
    await getHomeSectionsData();

  const renderedSections = await Promise.all(
    sections.map(async (section) => {
      const cfg = section.config;

      switch (section.type) {
        case 'hero': {
          const bannerIds = strArray(cfg.bannerIds);
          const activeHero = banners.filter((b) => b.placement === 'hero');
          const picked =
            bannerIds.length > 0
              ? bannerIds
                  .map((id) => activeHero.find((b) => b.id === id))
                  .filter((b): b is DbBannerRecord => Boolean(b))
              : activeHero;

          if (picked.length === 0) return null;

          const slides: HeroSlide[] = picked.map((b) => ({
            id: b.id,
            eyebrow: '',
            title: b.title || '',
            subtitle: b.subtitle || '',
            ctaLabel: b.ctaText || 'Shop Now',
            ctaHref: b.ctaLink || '/collections/all',
            image: b.image,
            textTone: 'light',
          }));

          return <HeroSlider key={section.id} slides={slides} />;
        }

        case 'usp': {
          const items = Array.isArray(cfg.items)
            ? (cfg.items as UspItem[])
            : [];
          if (items.length === 0) return null;
          return <UspStrip key={section.id} items={items} />;
        }

        case 'categories': {
          const categoryIds = strArray(cfg.categoryIds);
          const limit = num(cfg.limit, 8);
          const picked =
            categoryIds.length > 0
              ? categoryIds
                  .map((id) => categories.find((c) => c.id === id))
                  .filter((c): c is DbCategoryRecord => Boolean(c))
              : categories;

          const tiles: CategoryTileItem[] = picked.slice(0, limit).map((c) => ({
            id: c.id,
            label: c.name,
            subtitle: c.description || undefined,
            href: `/collections/${c.slug}`,
            image: c.image || '/images/products/placeholder.jpg',
          }));

          if (tiles.length === 0) return null;

          return (
            <CategoryTiles
              key={section.id}
              eyebrow={str(cfg.eyebrow, 'Shop by Category')}
              title={str(cfg.title, 'Explore Categories')}
              tiles={tiles}
            />
          );
        }

        case 'newArrivals':
        case 'bestsellers':
        case 'featured':
        case 'carousel': {
          const flagMap = {
            newArrivals: 'isNew',
            bestsellers: 'isBestseller',
            featured: 'isFeatured',
            carousel: undefined,
          } as const;

          const defaultTitleMap = {
            newArrivals: 'New Arrivals',
            bestsellers: 'Bestsellers',
            featured: 'Featured Signatures',
            carousel: 'Featured Collection',
          } as const;

          const defaultHrefMap = {
            newArrivals: '/collections/new-arrivals',
            bestsellers: '/collections/bestsellers',
            featured: '/collections/featured',
            carousel: '/collections/all',
          } as const;

          const products = await getProductsForCarouselSection({
            productIds: strArray(cfg.productIds),
            collectionId: str(cfg.collectionId) || undefined,
            flag: flagMap[section.type],
            limit: num(cfg.limit, 8),
          });

          if (products.length === 0) return null;

          return (
            <ProductCarousel
              key={section.id}
              eyebrow={str(cfg.eyebrow)}
              title={str(cfg.title, defaultTitleMap[section.type])}
              viewAllHref={str(cfg.viewAllHref, defaultHrefMap[section.type])}
              products={products}
            />
          );
        }

        case 'promoBanner': {
          const bannerId = str(cfg.bannerId);
          const linkedBanner = bannerId
            ? banners.find((b) => b.id === bannerId)
            : banners.find((b) => b.placement === 'promo');

          const title = str(cfg.title, linkedBanner?.title || '');
          if (!title) return null;

          const rawImage = str(cfg.image, linkedBanner?.image || '');
          const image = rawImage ? resolveImageUrl(rawImage, '') : undefined;

          return (
            <PromoBanner
              key={section.id}
              eyebrow={str(cfg.eyebrow, 'Featured Edit')}
              title={title}
              description={str(cfg.description, linkedBanner?.subtitle || '')}
              highlights={strArray(cfg.highlights)}
              ctaLabel={str(
                cfg.ctaLabel,
                linkedBanner?.ctaText || 'Shop Collection'
              )}
              ctaHref={str(
                cfg.ctaHref,
                linkedBanner?.ctaLink || '/collections/all'
              )}
              secondaryCtaLabel={str(cfg.secondaryCtaLabel) || undefined}
              secondaryCtaHref={str(cfg.secondaryCtaHref) || undefined}
              image={image}
            />
          );
        }

        case 'occasions': {
          const rawTiles = Array.isArray(cfg.tiles)
            ? (cfg.tiles as OccasionTile[])
            : [];
          if (rawTiles.length === 0) return null;

          const tiles: OccasionTile[] = rawTiles.map((t) => ({
            ...t,
            image: resolveImageUrl(t.image, '/images/products/placeholder.jpg'),
          }));

          return (
            <OccasionTiles
              key={section.id}
              eyebrow={str(cfg.eyebrow)}
              title={str(cfg.title)}
              tiles={tiles}
            />
          );
        }

        case 'testimonials': {
          const limit = num(cfg.limit, 4);
          const items = testimonials.slice(0, limit);
          if (items.length === 0) return null;
          return (
            <Testimonials
              key={section.id}
              eyebrow={str(cfg.eyebrow)}
              title={str(cfg.title)}
              items={items}
            />
          );
        }

        case 'instagram': {
          const handle = str(cfg.handle);
          const rawPosts = Array.isArray(cfg.posts)
            ? (cfg.posts as {
                id: string;
                image: string;
                caption?: string;
                href?: string;
              }[])
            : [];

          if (rawPosts.length === 0) return null;

          const posts: InstagramPost[] = rawPosts.map((p) => ({
            id: p.id,
            image: resolveImageUrl(p.image, '/images/products/placeholder.jpg'),
            caption: p.caption || '',
            href: p.href || '/collections/all',
            handle,
          }));

          return (
            <InstagramGallery
              key={section.id}
              posts={posts}
              eyebrow={str(cfg.eyebrow) || handle || undefined}
              title={str(cfg.title) || undefined}
              description={str(cfg.description) || undefined}
            />
          );
        }

        case 'newsletter': {
          return (
            <Newsletter
              key={section.id}
              eyebrow={str(cfg.eyebrow) || undefined}
              title={str(cfg.title) || undefined}
              description={str(cfg.description) || undefined}
            />
          );
        }

        default: {
          console.warn(
            `[HomePage] Unknown HomeSection type "${section.type}" (id: ${section.id}). Skipping.`
          );
          return null;
        }
      }
    })
  );

  const popupBanner = banners.find((b) => b.placement === 'popup');

  return (
    <>
      {renderedSections}
      <PromoPopup
        banner={
          popupBanner
            ? {
                title: popupBanner.title || undefined,
                subtitle: popupBanner.subtitle || undefined,
                image: popupBanner.image,
                ctaText: popupBanner.ctaText || undefined,
              }
            : undefined
        }
      />
    </>
  );
}
