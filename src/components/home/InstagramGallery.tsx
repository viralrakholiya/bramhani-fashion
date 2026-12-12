'use client';

import Link from 'next/link';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { Camera, ChevronLeft, ChevronRight } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { ImageBox } from '@/components/ui/ImageBox';
import { useSiteConfig } from '@/components/providers/SiteConfigProvider';

export interface InstagramPost {
  id: string;
  image: string;
  caption: string;
  href: string;
  handle: string;
}

export interface InstagramGalleryProps {
  posts: InstagramPost[];
  eyebrow?: string;
  title?: string;
  description?: string;
}

export function InstagramGallery({
  posts,
  eyebrow,
  title,
  description,
}: InstagramGalleryProps) {
  const siteConfig = useSiteConfig();
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      align: 'start',
      slidesToScroll: 1,
      loop: true,
    },
    [Autoplay({ delay: 3200, stopOnInteraction: false, stopOnMouseEnter: true })]
  );

  if (!posts.length) return null;

  const igLink = siteConfig.socialLinks.find((s) => s.platform === 'instagram');
  const defaultHandle =
    posts[0]?.handle ||
    (igLink?.label && igLink.label.startsWith('@')
      ? igLink.label
      : `@${siteConfig.brand.shortName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'store'}`);

  return (
    <section className="py-14 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow={eyebrow || defaultHandle}
          title={title || `Styled in ${siteConfig.brand.shortName || siteConfig.brand.name}`}
          description={
            description ||
            `Tag ${eyebrow || defaultHandle} in your looks for a chance to be featured.`
          }
          align="center"
        />
      </Container>

      {/* Full-screen edge-to-edge Auto-Sliding Instagram Gallery */}
      <div className="relative w-full">
        <div ref={emblaRef} className="overflow-hidden">
          <div className="flex">
            {posts.map((post) => (
              <div
                key={post.id}
                className="min-w-0 flex-[0_0_50%] pl-1 sm:flex-[0_0_33.333%] sm:pl-1.5 lg:flex-[0_0_20%] xl:flex-[0_0_16.666%]"
              >
                <Link
                  href={post.href}
                  className="group relative block aspect-[3/4] overflow-hidden bg-surface"
                >
                  <ImageBox
                    src={post.image}
                    alt={post.caption}
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 17vw"
                    className="h-full w-full"
                    imageClassName="object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-foreground/65 p-4 text-center text-background opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <Camera className="mb-2 h-5 w-5 text-background" />
                    <p className="text-xs leading-relaxed">{post.caption}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => emblaApi?.scrollPrev()}
          aria-label="Previous Instagram look"
          className="hidden sm:inline-flex absolute left-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow-editorial hover:bg-primary hover:text-primary-foreground transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => emblaApi?.scrollNext()}
          aria-label="Next Instagram look"
          className="hidden sm:inline-flex absolute right-4 top-1/2 -translate-y-1/2 z-10 h-10 w-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow-editorial hover:bg-primary hover:text-primary-foreground transition-colors"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
