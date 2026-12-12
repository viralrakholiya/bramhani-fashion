'use client';

import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { SectionHeading } from '@/components/common/SectionHeading';
import { ProductCard } from '@/components/product/ProductCard';
import type { Product } from '@/types';

export interface ProductCarouselProps {
  eyebrow?: string;
  title: string;
  viewAllHref?: string;
  products: Product[];
}

export function ProductCarousel({
  eyebrow,
  title,
  viewAllHref,
  products,
}: ProductCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      align: 'start',
      slidesToScroll: 1,
      containScroll: 'trimSnaps',
      loop: true,
    },
    [Autoplay({ delay: 4200, stopOnInteraction: false, stopOnMouseEnter: true })]
  );

  if (!products.length) return null;

  return (
    <section className="py-12 sm:py-16">
      <Container>
        <div className="relative">
          <SectionHeading
            eyebrow={eyebrow}
            title={title}
            viewAllHref={viewAllHref}
            align="left"
          />

          <div className="relative">
            <div ref={emblaRef} className="overflow-hidden py-1">
              <div className="-ml-4 flex">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="min-w-0 flex-[0_0_50%] pl-4 sm:flex-[0_0_33.333%] lg:flex-[0_0_25%]"
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              aria-label={`Previous ${title}`}
              className="hidden md:inline-flex absolute -left-3 top-[38%] z-10 h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-card hover:border-primary hover:text-primary transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              aria-label={`Next ${title}`}
              className="hidden md:inline-flex absolute -right-3 top-[38%] z-10 h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-card hover:border-primary hover:text-primary transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </Container>
    </section>
  );
}
