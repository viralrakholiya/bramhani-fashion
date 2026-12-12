'use client';

import Link from 'next/link';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { ImageBox } from '@/components/ui/ImageBox';

export interface CategoryTileItem {
  id: string;
  label: string;
  subtitle?: string;
  href: string;
  image: string;
}

export interface CategoryTilesProps {
  tiles: CategoryTileItem[];
  eyebrow?: string;
  title?: string;
}

export function CategoryTiles({
  tiles,
  eyebrow = 'Curated Selections',
  title = 'Shop by Category',
}: CategoryTilesProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      align: 'start',
      slidesToScroll: 1,
      containScroll: 'trimSnaps',
      loop: true,
    },
    [Autoplay({ delay: 3500, stopOnInteraction: false, stopOnMouseEnter: true })]
  );

  return (
    <section className="py-14 sm:py-20">
      <Container>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8 sm:mb-10">
          <SectionHeading
            eyebrow={eyebrow}
            title={title}
            align="left"
            className="mb-0 sm:mb-0"
          />
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              aria-label="Previous category"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              aria-label="Next category"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </Container>

      {/* Full-width edge-to-edge Auto-Sliding Category Carousel */}
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div ref={emblaRef} className="overflow-hidden">
          <div className="-ml-4 sm:-ml-5 flex">
            {tiles.map((tile) => (
              <div
                key={tile.id}
                className="min-w-0 flex-[0_0_76%] pl-4 sm:flex-[0_0_45%] sm:pl-5 md:flex-[0_0_32%] lg:flex-[0_0_24%] xl:flex-[0_0_21%]"
              >
                <Link
                  href={tile.href}
                  className="group relative block aspect-[3/4] w-full overflow-hidden rounded-theme bg-surface shadow-card"
                >
                  <ImageBox
                    src={tile.image}
                    alt={tile.label}
                    sizes="(max-width: 640px) 76vw, (max-width: 1024px) 32vw, 24vw"
                    className="h-full w-full"
                    imageClassName="object-top transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/15 to-transparent" />
                  <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2 rounded-theme bg-background/95 px-4 py-3 shadow-editorial backdrop-blur-xs transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold uppercase tracking-[0.14em]">
                        {tile.label}
                      </p>
                      {tile.subtitle && (
                        <p className="mt-0.5 truncate text-[11px] opacity-75">
                          {tile.subtitle}
                        </p>
                      )}
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
